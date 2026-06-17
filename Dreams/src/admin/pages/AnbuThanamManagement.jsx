import React, { useState, useEffect, useRef } from 'react';
import { Upload, Trash2, Edit2, Eye, EyeOff, AlertCircle, CheckCircle } from 'lucide-react';
import axios from 'axios';

/**
 * @typedef {Object} AnbuThanamImage
 * @property {number} id
 * @property {string} title
 * @property {string} description
 * @property {string} image_url
 * @property {string} category
 * @property {'active' | 'inactive'} status
 * @property {string} created_at
 */

// Create API instance for anbu-thanam endpoints
const api = axios.create({
  baseURL: 'http://localhost:5000/api'
});

const AnbuThanamManagement = () => {
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [previewUrls, setPreviewUrls] = useState([]);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    loadImages();
  }, []);

  const loadImages = async () => {
    try {
      setLoading(true);
      console.log('📡 Fetching images from:', 'http://localhost:5000/api/anbu-thanam/images?admin=true');
      const response = await api.get('/anbu-thanam/images?admin=true');
      
      console.log('📥 Response received:', response.data);
      
      if (response.data && response.data.data) {
        console.log(`✅ Got ${response.data.data.length} images`);
        response.data.data.forEach((img, idx) => {
          console.log(`  Image ${idx + 1}:`, {
            id: img.id,
            title: img.title,
            url: img.image_url,
            status: img.status
          });
        });
        setImages(response.data.data);
      } else {
        console.warn('⚠️ Unexpected response format:', response.data);
        setImages([]);
      }
    } catch (error) {
      console.error('❌ Error loading images:', error);
      setMessage({ type: 'error', text: 'Failed to load images: ' + error.message });
    } finally {
      setLoading(false);
    }
  };

  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      // Validate file type
      const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
      const validFiles = files.filter(file => validTypes.includes(file.type) && file.size <= 5 * 1024 * 1024);

      if (validFiles.length !== files.length) {
        setMessage({ type: 'error', text: 'Some files were skipped (invalid type or >5MB)' });
      }

      setSelectedFiles(validFiles);
      
      // Generate previews
      const urls = validFiles.map(file => URL.createObjectURL(file));
      setPreviewUrls(urls);
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();

    if (selectedFiles.length === 0) {
      setMessage({ type: 'error', text: 'Please select at least one image' });
      return;
    }

    try {
      setUploading(true);
      
      let uploadedCount = 0;
      for (const file of selectedFiles) {
        const formData = new FormData();
        formData.append('image', file);

        console.log(`📤 Uploading image ${uploadedCount + 1}/${selectedFiles.length}`);
        await api.post('/anbu-thanam/images', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        uploadedCount++;
      }

      setMessage({ type: 'success', text: `Successfully uploaded ${uploadedCount} image(s)` });

      // Reset form
      setSelectedFiles([]);
      setPreviewUrls([]);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }

      // Reload images
      loadImages();
    } catch (error) {
      console.error('❌ Upload/Update Error:', error);
      console.error('Response data:', error.response?.data);
      const errorMessage = error.response?.data?.error || error.response?.data?.message || error.message;
      setMessage({ type: 'error', text: `Failed to upload image: ${errorMessage}` });
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this image?')) {
      return;
    }

    try {
      await api.delete(`/anbu-thanam/images/${id}`);
      setMessage({ type: 'success', text: 'Image deleted successfully' });
      loadImages();
    } catch (error) {
      console.error('Error deleting image:', error);
      setMessage({ type: 'error', text: 'Failed to delete image' });
    }
  };

  const handleCancel = () => {
    setSelectedFiles([]);
    setPreviewUrls([]);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-secondary-beige to-white p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-primary-maroon mb-2">Anbu Thanam Management</h1>
          <p className="text-secondary-brown/70">Manage charity and donation images</p>
        </div>

        {/* Messages */}
        {message && (
          <div className={`mb-6 p-4 rounded-lg flex items-center gap-3 ${
            message.type === 'success'
              ? 'bg-green-50 border border-green-200 text-green-700'
              : 'bg-red-50 border border-red-200 text-red-700'
          }`}>
            {message.type === 'success' ? (
              <CheckCircle size={20} />
            ) : (
              <AlertCircle size={20} />
            )}
            {message.text}
          </div>
        )}

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Upload Form */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-lg p-6 sticky top-8">
              <h2 className="text-2xl font-bold text-primary-maroon mb-6">
                Upload Image
              </h2>

              <form onSubmit={handleUpload} className="space-y-4">
                {/* File Upload */}
                <div>
                  <label className="block text-sm font-bold text-primary-maroon mb-2">
                    Image
                  </label>
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="border-2 border-dashed border-primary-gold/50 rounded-lg p-6 text-center cursor-pointer hover:border-primary-gold transition-colors"
                  >
                    <Upload className="mx-auto mb-2 text-primary-gold" size={24} />
                    <p className="text-sm text-secondary-brown/70 font-semibold">
                      Click to select multiple images
                    </p>
                    <p className="text-xs text-secondary-brown/50 mt-1">
                      Hold Ctrl or Shift to select multiple (JPG, PNG, WebP)
                    </p>
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    multiple
                    onChange={handleFileSelect}
                    className="hidden"
                  />
                </div>

                {/* Preview */}
                {previewUrls.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-secondary-brown/70">{previewUrls.length} file(s) selected</p>
                    <div className="grid grid-cols-3 gap-2">
                      {previewUrls.map((url, idx) => (
                        <div key={idx} className="relative aspect-square">
                          <img
                            src={url}
                            alt={`Preview ${idx + 1}`}
                            className="w-full h-full object-cover rounded-lg border border-secondary-brown/20"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Buttons */}
                <div className="flex gap-2 pt-4">
                  <button
                    type="submit"
                    disabled={uploading}
                    className="flex-1 bg-primary-maroon text-primary-gold font-bold py-2 rounded-lg hover:bg-primary-maroon/90 disabled:opacity-50"
                  >
                    {uploading ? 'Uploading...' : 'Upload'}
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* Images Grid */}
          <div className="lg:col-span-2">
            {loading ? (
              <div className="text-center py-20">
                <p className="text-secondary-brown/70">Loading images...</p>
              </div>
            ) : images.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {images.map((image) => (
                  <div key={image.id} className="bg-white rounded-lg shadow-lg overflow-hidden hover:shadow-xl transition-shadow">
                    {/* Image */}
                    <div className="relative h-40 bg-gray-200 overflow-hidden">
                      <img
                        src={image.image_url}
                        alt={image.title}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          console.error('❌ Image failed to load:', image.image_url);
                          e.target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"%3E%3Crect fill="%23ddd" width="400" height="300"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" font-family="Arial" font-size="16" fill="%23666"%3EImage Failed to Load%3C/text%3E%3Ctext x="50%25" y="60%25" dominant-baseline="middle" text-anchor="middle" font-family="Arial" font-size="12" fill="%23999" text-decoration="break-word"%3E%3C/text%3E%3C/svg%3E';
                        }}
                        onLoad={() => console.log('✅ Image loaded:', image.image_url)}
                      />
                      <div className="absolute top-2 right-2 bg-primary-maroon text-primary-gold px-3 py-1 rounded-full text-xs font-bold">
                        {image.status}
                      </div>
                    </div>

                      {/* Actions */}
                      <div className="flex gap-2 p-4">
                        <button
                          onClick={() => handleDelete(image.id)}
                          className="flex-1 flex items-center justify-center gap-1 bg-red-50 text-red-600 hover:bg-red-100 py-2 rounded font-bold text-sm transition-colors"
                        >
                          <Trash2 size={16} /> Delete
                        </button>
                      </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-20 bg-white rounded-lg">
                <p className="text-secondary-brown/70">No images uploaded yet. Upload your first image!</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnbuThanamManagement;
