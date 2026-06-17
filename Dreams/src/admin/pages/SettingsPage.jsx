import { useState, useEffect } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';

export default function SettingsPage() {
  const [settings, setSettings] = useState({});
  const [profile, setProfile] = useState({ name: '', email: '', password: '' });
  const [activeTab, setActiveTab] = useState('site'); // 'site' or 'profile'
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [settingsRes, profileRes] = await Promise.all([
          api.get('/settings'),
          api.get('/profile')
        ]);
        setSettings(settingsRes.data.data);
        setProfile({ ...profileRes.data.data, password: '' });
      } catch (err) {
        toast.error('Failed to load settings');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleSettingsSave = async (e) => {
    e.preventDefault();
    try {
      await api.put('/settings', settings);
      toast.success('Site settings updated');
    } catch (err) {
      toast.error('Failed to update settings');
    }
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    try {
      await api.put('/profile', profile);
      toast.success('Profile updated');
      setProfile({ ...profile, password: '' }); // reset password field
    } catch (err) {
      toast.error('Failed to update profile');
    }
  };

  if (loading) return <div className="p-8">Loading...</div>;

  return (
    <div className="space-y-6 max-w-4xl">
      <h1 className="text-3xl font-serif font-bold text-[#6B171F]">Settings</h1>
      
      <div className="flex gap-4 border-b border-gray-200">
        <button 
          onClick={() => setActiveTab('site')} 
          className={`py-2 px-4 font-bold border-b-2 transition-colors ${activeTab === 'site' ? 'border-[#6B171F] text-[#6B171F]' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
        >
          Site Settings
        </button>
        <button 
          onClick={() => setActiveTab('profile')} 
          className={`py-2 px-4 font-bold border-b-2 transition-colors ${activeTab === 'profile' ? 'border-[#6B171F] text-[#6B171F]' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
        >
          Admin Profile
        </button>
      </div>

      <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
        {activeTab === 'site' && (
          <form onSubmit={handleSettingsSave} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Site Name</label>
                <input type="text" value={settings.site_name || ''} onChange={e => setSettings({...settings, site_name: e.target.value})} className="w-full p-3 border rounded-xl" />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Tagline</label>
                <input type="text" value={settings.tagline || ''} onChange={e => setSettings({...settings, tagline: e.target.value})} className="w-full p-3 border rounded-xl" />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Phone</label>
                <input type="text" value={settings.phone || ''} onChange={e => setSettings({...settings, phone: e.target.value})} className="w-full p-3 border rounded-xl" />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Email</label>
                <input type="email" value={settings.email || ''} onChange={e => setSettings({...settings, email: e.target.value})} className="w-full p-3 border rounded-xl" />
              </div>
            </div>
            <button type="submit" className="mt-4 bg-[#6B171F] text-white px-6 py-2 rounded-xl font-bold">Save Settings</button>
          </form>
        )}

        {activeTab === 'profile' && (
          <form onSubmit={handleProfileSave} className="space-y-4">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Name</label>
              <input type="text" value={profile.name || ''} onChange={e => setProfile({...profile, name: e.target.value})} className="w-full p-3 border rounded-xl" required />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Email</label>
              <input type="email" value={profile.email || ''} onChange={e => setProfile({...profile, email: e.target.value})} className="w-full p-3 border rounded-xl" required />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">New Password (leave blank to keep current)</label>
              <input type="password" value={profile.password || ''} onChange={e => setProfile({...profile, password: e.target.value})} className="w-full p-3 border rounded-xl" />
            </div>
            <button type="submit" className="mt-4 bg-[#6B171F] text-white px-6 py-2 rounded-xl font-bold">Update Profile</button>
          </form>
        )}
      </div>
    </div>
  );
}
