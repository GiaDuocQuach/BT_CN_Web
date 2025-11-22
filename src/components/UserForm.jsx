import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import './UserForm.css';

const UserForm = ({ user, onSave, onCancel, isOpen }) => {
  const initialFormData = useMemo(() => ({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    username: user?.username || '',
    website: user?.website || '',
    street: user?.address?.street || '',
    suite: user?.address?.suite || '',
    city: user?.address?.city || '',
    zipcode: user?.address?.zipcode || '',
    lat: user?.address?.geo?.lat || '',
    lng: user?.address?.geo?.lng || '',
    companyName: user?.company?.name || '',
    catchPhrase: user?.company?.catchPhrase || '',
    bs: user?.company?.bs || '',
  }), [user]);

  const [formData, setFormData] = useState(initialFormData);
  const [errors, setErrors] = useState({});
  const nameRef = useRef(null);

  if (JSON.stringify(formData) !== JSON.stringify(initialFormData) && isOpen) {
    setFormData(initialFormData);
    setErrors({});
  }

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onCancel();
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    if (nameRef.current) {
      setTimeout(() => nameRef.current.focus(), 100);
    }

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onCancel]);

  const handleChange = useCallback((e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: '',
      }));
    }
  }, [errors]);

  const validate = useCallback(() => {
    const newErrors = {};

    const trimmedName = formData.name.trim();
    if (!trimmedName) {
      newErrors.name = 'Name is required';
    } else if (trimmedName.length < 2) {
      newErrors.name = 'Name must be at least 2 characters';
    }

    const trimmedEmail = formData.email.trim();
    if (!trimmedEmail) {
      newErrors.email = 'Email is required';
    } else if (!/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(trimmedEmail)) {
      newErrors.email = 'Please enter a valid email address';
    }

    const trimmedPhone = formData.phone.trim();
    if (!trimmedPhone) {
      newErrors.phone = 'Phone is required';
    } else if (trimmedPhone.length < 10) {
      newErrors.phone = 'Phone must be at least 10 digits';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [formData]);

  const handleSubmit = useCallback((e) => {
    e.preventDefault();
    if (validate()) {
      const { companyName, catchPhrase, bs, street, suite, city, zipcode, lat, lng, ...restFormData } = formData;

      const trimmedData = Object.fromEntries(
        Object.entries(restFormData).map(([key, value]) => [
          key,
          typeof value === 'string' ? value.trim() : value
        ])
      );

      const userData = {
        ...trimmedData,
        address: {
          street: street?.trim() || '',
          suite: suite?.trim() || '',
          city: city?.trim() || '',
          zipcode: zipcode?.trim() || '',
          geo: {
            lat: lat?.trim() || '',
            lng: lng?.trim() || '',
          },
        },
        company: {
          name: companyName?.trim() || '',
          catchPhrase: catchPhrase?.trim() || '',
          bs: bs?.trim() || '',
        },
      };
      onSave(userData);
    }
  }, [formData, onSave, validate]);

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{user ? 'Edit User' : 'Add New User'}</h2>
          <button className="close-btn" onClick={onCancel}>
            ×
          </button>
        </div>
        <form onSubmit={handleSubmit} className="user-form">
          <div className="form-group">
            <label htmlFor="name">
              Name <span className="required">*</span>
            </label>
            <input
              ref={nameRef}
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className={errors.name ? 'error' : ''}
              autoComplete="name"
              aria-describedby={errors.name ? 'name-error' : undefined}
            />
            {errors.name && <span id="name-error" className="error-message" role="alert">{errors.name}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="email">
              Email <span className="required">*</span>
            </label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className={errors.email ? 'error' : ''}
              autoComplete="email"
              aria-describedby={errors.email ? 'email-error' : undefined}
            />
            {errors.email && <span id="email-error" className="error-message" role="alert">{errors.email}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="phone">
              Phone <span className="required">*</span>
            </label>
            <input
              type="tel"
              id="phone"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              className={errors.phone ? 'error' : ''}
            />
            {errors.phone && <span className="error-message">{errors.phone}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="username">Username</label>
            <input
              type="text"
              id="username"
              name="username"
              value={formData.username}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label htmlFor="website">Website</label>
            <input
              type="text"
              id="website"
              name="website"
              value={formData.website}
              onChange={handleChange}
              placeholder="e.g. example.com"
            />
          </div>

          <div className="form-section">
            <h3 className="section-title">
              Address Information
            </h3>

            <div className="form-group">
              <label htmlFor="street">Street</label>
              <input
                type="text"
                id="street"
                name="street"
                value={formData.street}
                onChange={handleChange}
                placeholder="Enter street address"
              />
            </div>

            <div className="form-group">
              <label htmlFor="suite">Suite/Apartment</label>
              <input
                type="text"
                id="suite"
                name="suite"
                value={formData.suite}
                onChange={handleChange}
                placeholder="Apt. 123, Suite 456"
              />
            </div>

            <div className="form-group">
              <label htmlFor="city">City</label>
              <input
                type="text"
                id="city"
                name="city"
                value={formData.city}
                onChange={handleChange}
                placeholder="Enter city"
              />
            </div>

            <div className="form-group">
              <label htmlFor="zipcode">Zip Code</label>
              <input
                type="text"
                id="zipcode"
                name="zipcode"
                value={formData.zipcode}
                onChange={handleChange}
                placeholder="12345-6789"
              />
            </div>

            <div className="form-group">
              <label htmlFor="lat">Latitude</label>
              <input
                type="text"
                id="lat"
                name="lat"
                value={formData.lat}
                onChange={handleChange}
                placeholder="e.g. -37.3159"
              />
            </div>

            <div className="form-group">
              <label htmlFor="lng">Longitude</label>
              <input
                type="text"
                id="lng"
                name="lng"
                value={formData.lng}
                onChange={handleChange}
                placeholder="e.g. 81.1496"
              />
            </div>
          </div>

          <div className="form-section">
            <h3 className="section-title">
              Company Information
            </h3>

            <div className="form-group">
              <label htmlFor="companyName">Company Name</label>
              <input
                type="text"
                id="companyName"
                name="companyName"
                value={formData.companyName}
                onChange={handleChange}
                placeholder="Enter company name"
              />
            </div>

            <div className="form-group">
              <label htmlFor="catchPhrase">Catch Phrase</label>
              <input
                type="text"
                id="catchPhrase"
                name="catchPhrase"
                value={formData.catchPhrase}
                onChange={handleChange}
                placeholder="Enter catch phrase"
              />
            </div>

            <div className="form-group">
              <label htmlFor="bs">Business Strategy (BS)</label>
              <input
                type="text"
                id="bs"
                name="bs"
                value={formData.bs}
                onChange={handleChange}
                placeholder="Enter business strategy"
              />
            </div>
          </div>

          <div className="form-actions">
            <button type="button" className="btn-cancel" onClick={onCancel}>
              Cancel
            </button>
            <button type="submit" className="btn-save">
              {user ? 'Update' : 'Create'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UserForm;

