
import React, { useState, useRef } from 'react';
import { 
  User, 
  Edit3, 
  Phone, 
  Mail, 
  MapPin, 
  Calendar,
  Camera,
  Shield,
  Bell,
  CreditCard,
  Star,
  Award,
  Settings,
  LogOut,
  Save,
  X
} from 'lucide-react';

interface UserProfile {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  address: string;
  profilePicture: string;
  joinDate: Date;
  totalRides: number;
  rating: number;
  verified: boolean;
}

interface EmergencyContact {
  id: string;
  name: string;
  phone: string;
  relationship: string;
}

interface NotificationSettings {
  pushNotifications: boolean;
  emailNotifications: boolean;
  smsNotifications: boolean;
  tripUpdates: boolean;
  promotions: boolean;
  newFeatures: boolean;
}

const Profile: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'profile' | 'emergency' | 'notifications' | 'privacy'>('profile');
  const [isEditing, setIsEditing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [profile, setProfile] = useState<UserProfile>({
    firstName: 'Sarah',
    lastName: 'Johnson',
    email: 'sarah.johnson@email.com',
    phone: '+1 (555) 123-4567',
    dateOfBirth: '1990-05-15',
    address: '123 Main Street, San Francisco, CA 94102',
    profilePicture: '',
    joinDate: new Date(2023, 0, 15),
    totalRides: 247,
    rating: 4.9,
    verified: true
  });

  const [editedProfile, setEditedProfile] = useState<UserProfile>(profile);

  const [emergencyContacts, setEmergencyContacts] = useState<EmergencyContact[]>([
    {
      id: '1',
      name: 'John Johnson',
      phone: '+1 (555) 987-6543',
      relationship: 'Spouse'
    },
    {
      id: '2',
      name: 'Mary Smith',
      phone: '+1 (555) 456-7890',
      relationship: 'Sister'
    }
  ]);

  const [notifications, setNotifications] = useState<NotificationSettings>({
    pushNotifications: true,
    emailNotifications: true,
    smsNotifications: false,
    tripUpdates: true,
    promotions: false,
    newFeatures: true
  });

  const [newEmergencyContact, setNewEmergencyContact] = useState({
    name: '',
    phone: '',
    relationship: ''
  });

  const [showAddContact, setShowAddContact] = useState(false);

  const handleProfileSave = () => {
    setProfile(editedProfile);
    setIsEditing(false);
    // In a real app, this would make an API call
  };

  const handleProfileCancel = () => {
    setEditedProfile(profile);
    setIsEditing(false);
  };

  const handlePhotoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const photoUrl = e.target?.result as string;
        setEditedProfile({ ...editedProfile, profilePicture: photoUrl });
      };
      reader.readAsDataURL(file);
    }
  };

  const addEmergencyContact = () => {
    if (!newEmergencyContact.name || !newEmergencyContact.phone) {
      alert('Please fill in all required fields');
      return;
    }

    const contact: EmergencyContact = {
      id: Date.now().toString(),
      ...newEmergencyContact
    };

    setEmergencyContacts([...emergencyContacts, contact]);
    setNewEmergencyContact({ name: '', phone: '', relationship: '' });
    setShowAddContact(false);
  };

  const removeEmergencyContact = (id: string) => {
    if (confirm('Are you sure you want to remove this emergency contact?')) {
      setEmergencyContacts(contacts => contacts.filter(c => c.id !== id));
    }
  };

  const updateNotificationSetting = (key: keyof NotificationSettings, value: boolean) => {
    setNotifications({ ...notifications, [key]: value });
  };

  const renderProfileTab = () => (
    <div style={{ padding: '20px' }}>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: '24px'
      }}>
        <h2 style={{ fontSize: '24px', fontWeight: '700', color: '#1e293b' }}>
          Profile Information
        </h2>
        {!isEditing ? (
          <button
            onClick={() => setIsEditing(true)}
            style={{
              background: '#3b82f6',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              padding: '8px 12px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '14px',
              fontWeight: '600'
            }}
          >
            <Edit3 size={16} />
            Edit Profile
          </button>
        ) : (
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              onClick={handleProfileSave}
              style={{
                background: '#10b981',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                padding: '8px 12px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                fontSize: '14px',
                fontWeight: '600'
              }}
            >
              <Save size={16} />
              Save
            </button>
            <button
              onClick={handleProfileCancel}
              style={{
                background: '#ef4444',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                padding: '8px 12px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                fontSize: '14px',
                fontWeight: '600'
              }}
            >
              <X size={16} />
              Cancel
            </button>
          </div>
        )}
      </div>

      <div style={{
        background: 'white',
        borderRadius: '12px',
        padding: '24px',
        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
        marginBottom: '20px'
      }}>
        {/* Profile Picture Section */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '20px',
          marginBottom: '32px'
        }}>
          <div style={{ position: 'relative' }}>
            <div style={{
              width: '100px',
              height: '100px',
              borderRadius: '50%',
              background: editedProfile.profilePicture 
                ? `url(${editedProfile.profilePicture}) center/cover` 
                : 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '36px',
              color: 'white',
              fontWeight: '600'
            }}>
              {!editedProfile.profilePicture && `${profile.firstName[0]}${profile.lastName[0]}`}
            </div>
            {isEditing && (
              <button
                onClick={() => fileInputRef.current?.click()}
                style={{
                  position: 'absolute',
                  bottom: '0',
                  right: '0',
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  background: '#3b82f6',
                  color: 'white',
                  border: '2px solid white',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <Camera size={16} />
              </button>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handlePhotoUpload}
              style={{ display: 'none' }}
            />
          </div>

          <div>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              marginBottom: '8px'
            }}>
              <h3 style={{ fontSize: '24px', fontWeight: '700', color: '#1e293b', margin: 0 }}>
                {profile.firstName} {profile.lastName}
              </h3>
              {profile.verified && (
                <div style={{
                  background: '#10b981',
                  color: 'white',
                  padding: '4px 8px',
                  borderRadius: '12px',
                  fontSize: '12px',
                  fontWeight: '500',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px'
                }}>
                  <Shield size={12} />
                  Verified
                </div>
              )}
            </div>
            
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '16px',
              fontSize: '14px',
              color: '#64748b'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Calendar size={14} />
                Member since {profile.joinDate.getFullYear()}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Star size={14} color="#f59e0b" fill="#f59e0b" />
                {profile.rating} rating
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Award size={14} />
                {profile.totalRides} trips
              </div>
            </div>
          </div>
        </div>

        {/* Form Fields */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div style={{ display: 'flex', gap: '16px' }}>
            <div style={{ flex: 1 }}>
              <label style={{
                display: 'block',
                fontSize: '14px',
                fontWeight: '500',
                color: '#374151',
                marginBottom: '6px'
              }}>
                First Name
              </label>
              {isEditing ? (
                <input
                  type="text"
                  value={editedProfile.firstName}
                  onChange={(e) => setEditedProfile({...editedProfile, firstName: e.target.value})}
                  style={{
                    width: '100%',
                    padding: '12px',
                    border: '1px solid #d1d5db',
                    borderRadius: '8px',
                    fontSize: '16px'
                  }}
                />
              ) : (
                <div style={{
                  padding: '12px',
                  background: '#f9fafb',
                  borderRadius: '8px',
                  fontSize: '16px'
                }}>
                  {profile.firstName}
                </div>
              )}
            </div>
            <div style={{ flex: 1 }}>
              <label style={{
                display: 'block',
                fontSize: '14px',
                fontWeight: '500',
                color: '#374151',
                marginBottom: '6px'
              }}>
                Last Name
              </label>
              {isEditing ? (
                <input
                  type="text"
                  value={editedProfile.lastName}
                  onChange={(e) => setEditedProfile({...editedProfile, lastName: e.target.value})}
                  style={{
                    width: '100%',
                    padding: '12px',
                    border: '1px solid #d1d5db',
                    borderRadius: '8px',
                    fontSize: '16px'
                  }}
                />
              ) : (
                <div style={{
                  padding: '12px',
                  background: '#f9fafb',
                  borderRadius: '8px',
                  fontSize: '16px'
                }}>
                  {profile.lastName}
                </div>
              )}
            </div>
          </div>

          <div>
            <label style={{
              display: 'block',
              fontSize: '14px',
              fontWeight: '500',
              color: '#374151',
              marginBottom: '6px'
            }}>
              Email Address
            </label>
            {isEditing ? (
              <input
                type="email"
                value={editedProfile.email}
                onChange={(e) => setEditedProfile({...editedProfile, email: e.target.value})}
                style={{
                  width: '100%',
                  padding: '12px',
                  border: '1px solid #d1d5db',
                  borderRadius: '8px',
                  fontSize: '16px'
                }}
              />
            ) : (
              <div style={{
                padding: '12px',
                background: '#f9fafb',
                borderRadius: '8px',
                fontSize: '16px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}>
                <Mail size={16} color="#64748b" />
                {profile.email}
              </div>
            )}
          </div>

          <div>
            <label style={{
              display: 'block',
              fontSize: '14px',
              fontWeight: '500',
              color: '#374151',
              marginBottom: '6px'
            }}>
              Phone Number
            </label>
            {isEditing ? (
              <input
                type="tel"
                value={editedProfile.phone}
                onChange={(e) => setEditedProfile({...editedProfile, phone: e.target.value})}
                style={{
                  width: '100%',
                  padding: '12px',
                  border: '1px solid #d1d5db',
                  borderRadius: '8px',
                  fontSize: '16px'
                }}
              />
            ) : (
              <div style={{
                padding: '12px',
                background: '#f9fafb',
                borderRadius: '8px',
                fontSize: '16px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}>
                <Phone size={16} color="#64748b" />
                {profile.phone}
              </div>
            )}
          </div>

          <div>
            <label style={{
              display: 'block',
              fontSize: '14px',
              fontWeight: '500',
              color: '#374151',
              marginBottom: '6px'
            }}>
              Address
            </label>
            {isEditing ? (
              <input
                type="text"
                value={editedProfile.address}
                onChange={(e) => setEditedProfile({...editedProfile, address: e.target.value})}
                style={{
                  width: '100%',
                  padding: '12px',
                  border: '1px solid #d1d5db',
                  borderRadius: '8px',
                  fontSize: '16px'
                }}
              />
            ) : (
              <div style={{
                padding: '12px',
                background: '#f9fafb',
                borderRadius: '8px',
                fontSize: '16px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}>
                <MapPin size={16} color="#64748b" />
                {profile.address}
              </div>
            )}
          </div>

          <div>
            <label style={{
              display: 'block',
              fontSize: '14px',
              fontWeight: '500',
              color: '#374151',
              marginBottom: '6px'
            }}>
              Date of Birth
            </label>
            {isEditing ? (
              <input
                type="date"
                value={editedProfile.dateOfBirth}
                onChange={(e) => setEditedProfile({...editedProfile, dateOfBirth: e.target.value})}
                style={{
                  width: '100%',
                  padding: '12px',
                  border: '1px solid #d1d5db',
                  borderRadius: '8px',
                  fontSize: '16px'
                }}
              />
            ) : (
              <div style={{
                padding: '12px',
                background: '#f9fafb',
                borderRadius: '8px',
                fontSize: '16px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}>
                <Calendar size={16} color="#64748b" />
                {new Date(profile.dateOfBirth).toLocaleDateString()}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  const renderEmergencyTab = () => (
    <div style={{ padding: '20px' }}>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: '24px'
      }}>
        <h2 style={{ fontSize: '24px', fontWeight: '700', color: '#1e293b' }}>
          Emergency Contacts
        </h2>
        <button
          onClick={() => setShowAddContact(true)}
          style={{
            background: '#3b82f6',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            padding: '8px 12px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            fontSize: '14px',
            fontWeight: '600'
          }}
        >
          <User size={16} />
          Add Contact
        </button>
      </div>

      {showAddContact && (
        <div style={{
          background: 'white',
          borderRadius: '12px',
          padding: '20px',
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
          marginBottom: '20px'
        }}>
          <h3 style={{ fontSize: '18px', fontWeight: '600', color: '#1e293b', marginBottom: '16px' }}>
            Add Emergency Contact
          </h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <input
              type="text"
              placeholder="Full Name"
              value={newEmergencyContact.name}
              onChange={(e) => setNewEmergencyContact({...newEmergencyContact, name: e.target.value})}
              style={{
                width: '100%',
                padding: '12px',
                border: '1px solid #d1d5db',
                borderRadius: '8px',
                fontSize: '16px'
              }}
            />
            
            <input
              type="tel"
              placeholder="Phone Number"
              value={newEmergencyContact.phone}
              onChange={(e) => setNewEmergencyContact({...newEmergencyContact, phone: e.target.value})}
              style={{
                width: '100%',
                padding: '12px',
                border: '1px solid #d1d5db',
                borderRadius: '8px',
                fontSize: '16px'
              }}
            />
            
            <select
              value={newEmergencyContact.relationship}
              onChange={(e) => setNewEmergencyContact({...newEmergencyContact, relationship: e.target.value})}
              style={{
                width: '100%',
                padding: '12px',
                border: '1px solid #d1d5db',
                borderRadius: '8px',
                fontSize: '16px'
              }}
            >
              <option value="">Select Relationship</option>
              <option value="Spouse">Spouse</option>
              <option value="Parent">Parent</option>
              <option value="Sibling">Sibling</option>
              <option value="Child">Child</option>
              <option value="Friend">Friend</option>
              <option value="Other">Other</option>
            </select>
            
            <div style={{ display: 'flex', gap: '12px' }}>
              <button
                onClick={addEmergencyContact}
                style={{
                  flex: 1,
                  background: '#10b981',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '12px',
                  fontSize: '16px',
                  fontWeight: '600',
                  cursor: 'pointer'
                }}
              >
                Add Contact
              </button>
              <button
                onClick={() => {
                  setShowAddContact(false);
                  setNewEmergencyContact({ name: '', phone: '', relationship: '' });
                }}
                style={{
                  flex: 1,
                  background: '#ef4444',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '12px',
                  fontSize: '16px',
                  fontWeight: '600',
                  cursor: 'pointer'
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {emergencyContacts.map((contact) => (
          <div
            key={contact.id}
            style={{
              background: 'white',
              borderRadius: '12px',
              padding: '20px',
              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
            }}
          >
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}>
              <div>
                <h3 style={{ fontSize: '18px', fontWeight: '600', color: '#1e293b', margin: 0 }}>
                  {contact.name}
                </h3>
                <p style={{ fontSize: '14px', color: '#64748b', margin: '4px 0' }}>
                  {contact.relationship}
                </p>
                <p style={{ fontSize: '16px', color: '#374151', margin: 0 }}>
                  {contact.phone}
                </p>
              </div>
              
              <button
                onClick={() => removeEmergencyContact(contact.id)}
                style={{
                  background: '#fef2f2',
                  color: '#ef4444',
                  border: '1px solid #ef4444',
                  borderRadius: '8px',
                  padding: '8px 12px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: '500'
                }}
              >
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderNotificationsTab = () => (
    <div style={{ padding: '20px' }}>
      <h2 style={{ fontSize: '24px', fontWeight: '700', color: '#1e293b', marginBottom: '24px' }}>
        Notification Settings
      </h2>

      <div style={{
        background: 'white',
        borderRadius: '12px',
        padding: '24px',
        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
      }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {[
            {
              key: 'pushNotifications',
              title: 'Push Notifications',
              description: 'Receive notifications on your device',
              icon: Bell
            },
            {
              key: 'emailNotifications',
              title: 'Email Notifications',
              description: 'Receive notifications via email',
              icon: Mail
            },
            {
              key: 'smsNotifications',
              title: 'SMS Notifications',
              description: 'Receive notifications via text message',
              icon: Phone
            },
            {
              key: 'tripUpdates',
              title: 'Trip Updates',
              description: 'Get updates about your rides',
              icon: MapPin
            },
            {
              key: 'promotions',
              title: 'Promotions & Offers',
              description: 'Receive special offers and discounts',
              icon: Star
            },
            {
              key: 'newFeatures',
              title: 'New Features',
              description: 'Learn about new app features',
              icon: Settings
            }
          ].map(({ key, title, description, icon: Icon }) => (
            <div
              key={key}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingBottom: '24px',
                borderBottom: '1px solid #e2e8f0'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <Icon size={24} color="#64748b" />
                <div>
                  <h3 style={{ fontSize: '16px', fontWeight: '600', color: '#1e293b', margin: 0 }}>
                    {title}
                  </h3>
                  <p style={{ fontSize: '14px', color: '#64748b', margin: '4px 0 0 0' }}>
                    {description}
                  </p>
                </div>
              </div>
              
              <button
                onClick={() => updateNotificationSetting(key as keyof NotificationSettings, !notifications[key as keyof NotificationSettings])}
                style={{
                  width: '52px',
                  height: '32px',
                  borderRadius: '16px',
                  border: 'none',
                  cursor: 'pointer',
                  background: notifications[key as keyof NotificationSettings] ? '#3b82f6' : '#d1d5db',
                  position: 'relative',
                  transition: 'background-color 0.2s ease'
                }}
              >
                <div style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '50%',
                  background: 'white',
                  position: 'absolute',
                  top: '2px',
                  left: notifications[key as keyof NotificationSettings] ? '22px' : '2px',
                  transition: 'left 0.2s ease',
                  boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
                }} />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderPrivacyTab = () => (
    <div style={{ padding: '20px' }}>
      <h2 style={{ fontSize: '24px', fontWeight: '700', color: '#1e293b', marginBottom: '24px' }}>
        Privacy & Security
      </h2>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        {[
          {
            title: 'Change Password',
            description: 'Update your account password',
            icon: Shield,
            action: 'Change'
          },
          {
            title: 'Two-Factor Authentication',
            description: 'Add an extra layer of security',
            icon: Shield,
            action: 'Enable'
          },
          {
            title: 'Data Export',
            description: 'Download your personal data',
            icon: Settings,
            action: 'Export'
          },
          {
            title: 'Delete Account',
            description: 'Permanently delete your account',
            icon: X,
            action: 'Delete',
            danger: true
          }
        ].map(({ title, description, icon: Icon, action, danger }) => (
          <div
            key={title}
            style={{
              background: 'white',
              borderRadius: '12px',
              padding: '20px',
              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <Icon size={24} color={danger ? '#ef4444' : '#64748b'} />
              <div>
                <h3 style={{
                  fontSize: '16px',
                  fontWeight: '600',
                  color: danger ? '#ef4444' : '#1e293b',
                  margin: 0
                }}>
                  {title}
                </h3>
                <p style={{ fontSize: '14px', color: '#64748b', margin: '4px 0 0 0' }}>
                  {description}
                </p>
              </div>
            </div>
            
            <button
              onClick={() => alert(`${action} functionality would be implemented here`)}
              style={{
                background: danger ? '#fef2f2' : '#f1f5f9',
                color: danger ? '#ef4444' : '#3b82f6',
                border: `1px solid ${danger ? '#ef4444' : '#3b82f6'}`,
                borderRadius: '8px',
                padding: '8px 16px',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: '500'
              }}
            >
              {action}
            </button>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', background: '#f8fafc', minHeight: '100vh' }}>
      {/* Tab Navigation */}
      <div style={{
        background: 'white',
        borderBottom: '1px solid #e2e8f0',
        padding: '0 20px'
      }}>
        <div style={{ display: 'flex', gap: '32px' }}>
          {[
            { key: 'profile', label: 'Profile', icon: User },
            { key: 'emergency', label: 'Emergency', icon: Phone },
            { key: 'notifications', label: 'Notifications', icon: Bell },
            { key: 'privacy', label: 'Privacy', icon: Shield }
          ].map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setActiveTab(key as any)}
              style={{
                background: 'none',
                border: 'none',
                padding: '16px 0',
                cursor: 'pointer',
                borderBottom: activeTab === key ? '2px solid #3b82f6' : '2px solid transparent',
                color: activeTab === key ? '#3b82f6' : '#64748b',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                fontSize: '16px',
                fontWeight: '500',
                transition: 'all 0.2s ease'
              }}
            >
              <Icon size={20} />
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === 'profile' && renderProfileTab()}
      {activeTab === 'emergency' && renderEmergencyTab()}
      {activeTab === 'notifications' && renderNotificationsTab()}
      {activeTab === 'privacy' && renderPrivacyTab()}
    </div>
  );
};

export default Profile;
import React from 'react';

const Profile: React.FC = () => {
  return (
    <div style={{ padding: '20px' }}>
      <h2>Profile</h2>
      <p>Manage your admin profile and account settings.</p>
    </div>
  );
};

export default Profile;
