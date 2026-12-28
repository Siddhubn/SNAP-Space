from flask import (
    Flask,
    render_template,
    redirect,
    url_for,
    request,
    flash,
    jsonify,
    get_flashed_messages,
)
from flask_login import LoginManager, login_user, login_required, logout_user, current_user
from flask_migrate import Migrate
from flask_wtf.csrf import generate_csrf
from werkzeug.utils import secure_filename
import os
import time
from forms import LoginForm, RegisterForm
from models import db, User, Photo

app = Flask(__name__)
app.config.from_object('config.Config')
app.config.setdefault('MAX_CONTENT_LENGTH', 16 * 1024 * 1024)

db.init_app(app)
migrate = Migrate(app, db)
login_manager = LoginManager(app)
login_manager.login_view = 'login'

# Configure uploads
UPLOAD_FOLDER = app.config['UPLOADED_PHOTOS_DEST']
if not os.path.exists(UPLOAD_FOLDER):
    os.makedirs(UPLOAD_FOLDER)

app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER

ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif'}


@login_manager.user_loader
def load_user(user_id):
    return db.session.get(User, int(user_id))


def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS


def serialize_photo(photo):
    filepath = os.path.join(app.config['UPLOAD_FOLDER'], photo.filename)
    size_bytes = os.path.getsize(filepath) if os.path.exists(filepath) else None
    ext = photo.filename.rsplit('.', 1)[1].upper() if '.' in photo.filename else 'IMG'
    return {
        'id': photo.id,
        'filename': photo.filename,
        'url': url_for('static', filename=f'uploads/{photo.filename}'),
        'sizeBytes': size_bytes,
        'ext': ext,
    }


def list_sample_photos(limit=6):
    folder = app.config['UPLOAD_FOLDER']
    if not os.path.exists(folder):
        return []
    items = []
    for name in sorted(os.listdir(folder)):
        if allowed_file(name):
            items.append({
                'filename': name,
                'url': url_for('static', filename=f'uploads/{name}'),
            })
        if len(items) >= limit:
            break
    return items


def build_bootstrap(view, form=None, photos=None):
    flashes = [
        {'category': category, 'message': message}
        for category, message in get_flashed_messages(with_categories=True)
    ]
    user_payload = (
        {'id': current_user.id, 'username': current_user.username}
        if current_user.is_authenticated
        else None
    )
    form_errors = {}
    form_values = {}
    if form is not None:
        form_errors = {field: list(errs) for field, errs in form.errors.items()}
        if hasattr(form, 'username') and form.username.data:
            form_values['username'] = form.username.data

    photo_count = (
        Photo.query.filter_by(user_id=current_user.id).count()
        if current_user.is_authenticated
        else 0
    )

    return {
        'view': view,
        'user': user_payload,
        'csrfToken': generate_csrf(),
        'flashes': flashes,
        'formErrors': form_errors,
        'formValues': form_values,
        'photos': photos if photos is not None else [],
        'samplePhotos': list_sample_photos(),
        'stats': {
            'photoCount': photo_count,
        },
    }


def save_uploaded_photo(file_storage, user_id):
    raw_name = secure_filename(file_storage.filename or '')
    if not raw_name or not allowed_file(raw_name):
        return None
    filepath = os.path.join(app.config['UPLOAD_FOLDER'], raw_name)
    final_name = raw_name
    if os.path.exists(filepath):
        stem, ext = os.path.splitext(raw_name)
        final_name = f'{stem}_{int(time.time())}{ext}'
        filepath = os.path.join(app.config['UPLOAD_FOLDER'], final_name)
    file_storage.save(filepath)
    photo = Photo(filename=final_name, user_id=user_id)
    db.session.add(photo)
    db.session.commit()
    return photo


# Classic Flask routes (100% preserved)
@app.route('/')
def home():
    user_photos = (
        [serialize_photo(p) for p in Photo.query.filter_by(user_id=current_user.id).order_by(Photo.id.desc()).limit(6).all()]
        if current_user.is_authenticated
        else []
    )
    return render_template('home.html', bootstrap=build_bootstrap('home', photos=user_photos))


@app.route('/register', methods=['GET', 'POST'])
def register():
    if current_user.is_authenticated:
        return redirect(url_for('gallery'))
    form = RegisterForm()
    if form.validate_on_submit():
        user = User(username=form.username.data)
        user.set_password(form.password.data)
        db.session.add(user)
        db.session.commit()
        flash('Registration successful. You can now log in.', 'success')
        return redirect(url_for('login'))
    return render_template('register.html', form=form, bootstrap=build_bootstrap('register', form=form))


@app.route('/login', methods=['GET', 'POST'])
def login():
    if current_user.is_authenticated:
        return redirect(url_for('gallery'))
    form = LoginForm()
    if form.validate_on_submit():
        user = User.query.filter_by(username=form.username.data).first()
        if user and user.check_password(form.password.data):
            login_user(user)
            flash(f'Welcome back, {user.username}!', 'success')
            return redirect(url_for('gallery'))
        flash('Invalid username or password.', 'danger')
    return render_template('login.html', form=form, bootstrap=build_bootstrap('login', form=form))


@app.route('/logout')
@login_required
def logout():
    logout_user()
    flash('You have been logged out.', 'info')
    return redirect(url_for('home'))


@app.route('/upload', methods=['GET', 'POST'])
@login_required
def upload():
    if request.method == 'POST':
        file = request.files.get('photo')
        if file and file.filename and allowed_file(file.filename):
            save_uploaded_photo(file, current_user.id)
            flash('Image uploaded successfully!', 'success')
            return redirect(url_for('gallery'))
        flash('Invalid file type. Please upload PNG, JPG, JPEG, or GIF.', 'danger')
    return render_template('upload.html', bootstrap=build_bootstrap('upload'))


@app.route('/gallery')
@login_required
def gallery():
    images = Photo.query.filter_by(user_id=current_user.id).order_by(Photo.id.desc()).all()
    serialized = [serialize_photo(img) for img in images]
    return render_template(
        'gallery.html',
        images=images,
        bootstrap=build_bootstrap('gallery', photos=serialized),
    )


@app.route('/delete/<int:image_id>', methods=['GET', 'POST', 'DELETE'])
@login_required
def delete(image_id):
    photo = db.session.get(Photo, image_id)
    if photo is None:
        if request.accept_mimetypes.best == 'application/json':
            return jsonify({'error': 'Photo not found'}), 404
        flash('Image not found.', 'danger')
        return redirect(url_for('gallery'))

    if photo.user_id != current_user.id:
        if request.accept_mimetypes.best == 'application/json':
            return jsonify({'error': 'Forbidden'}), 403
        flash('You do not have permission to delete this image.', 'danger')
        return redirect(url_for('gallery'))

    filepath = os.path.join(app.config['UPLOAD_FOLDER'], photo.filename)
    if os.path.exists(filepath):
        os.remove(filepath)

    db.session.delete(photo)
    db.session.commit()

    if request.method == 'DELETE' or request.headers.get('X-Requested-With') == 'XMLHttpRequest':
        return jsonify({'deleted': image_id}), 200

    flash('Image deleted successfully!', 'success')
    return redirect(url_for('gallery'))


# Clean JSON API helpers for SPA interactions
@app.route('/api/me')
def api_me():
    if not current_user.is_authenticated:
        return jsonify({'user': None}), 200
    return jsonify({
        'user': {'id': current_user.id, 'username': current_user.username},
        'photoCount': Photo.query.filter_by(user_id=current_user.id).count(),
    }), 200


@app.route('/api/photos')
@login_required
def api_photos():
    images = Photo.query.filter_by(user_id=current_user.id).order_by(Photo.id.desc()).all()
    return jsonify({'photos': [serialize_photo(img) for img in images]}), 200


@app.route('/api/upload', methods=['POST'])
@login_required
def api_upload():
    file = request.files.get('photo')
    if not file or not file.filename:
        return jsonify({'error': 'No photo selected.'}), 400
    if not allowed_file(file.filename):
        return jsonify({'error': 'Invalid file type. Allowed: PNG, JPG, JPEG, GIF.'}), 400
    photo = save_uploaded_photo(file, current_user.id)
    if photo is None:
        return jsonify({'error': 'Could not save uploaded file.'}), 400
    return jsonify({'photo': serialize_photo(photo), 'message': 'Image uploaded successfully!'}), 201


@app.route('/api/photos/<int:image_id>', methods=['DELETE'])
@login_required
def api_delete_photo(image_id):
    photo = db.session.get(Photo, image_id)
    if photo is None:
        return jsonify({'error': 'Photo not found.'}), 404
    if photo.user_id != current_user.id:
        return jsonify({'error': 'Permission denied.'}), 403
    filepath = os.path.join(app.config['UPLOAD_FOLDER'], photo.filename)
    if os.path.exists(filepath):
        os.remove(filepath)
    db.session.delete(photo)
    db.session.commit()
    return jsonify({'deleted': image_id, 'message': 'Image deleted successfully!'}), 200



@app.after_request
def add_cache_headers(response):
    if request.path.startswith('/static/v2/') or request.path.startswith('/static/uploads/'):
        response.headers.setdefault('Cache-Control', 'public, max-age=86400')
    return response

if __name__ == '__main__':
    app.run(debug=True)
