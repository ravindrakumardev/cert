import React, { useState, useEffect, useRef } from 'react';
import AdminSidebar from '../../components/AdminSidebar';
import { apiFetch, FILE_BASE } from '../../utils/api';
import { Upload, Save, Sliders, Layout, Type, Palette, AlignCenter, AlignLeft, Award, Loader2, Plus, Eye } from 'lucide-react';

export default function TemplateBuilder() {
  const [templates, setTemplates] = useState([]);
  const [activeTemplate, setActiveTemplate] = useState(null);
  const [title, setTitle] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  // Inspector States
  const [selectedElement, setSelectedElement] = useState('name'); // name | course | date | cert_id | qr_code | barcode
  const [settings, setSettings] = useState({
    name: { x: 50, y: 42, size: 28, color: '#1e293b', align: 'center' },
    course: { x: 50, y: 56, size: 20, color: '#6366f1', align: 'center' },
    date: { x: 30, y: 75, size: 14, color: '#64748b', align: 'center' },
    cert_id: { x: 70, y: 75, size: 12, color: '#94a3b8', align: 'center' },
    qr_code: { x: 12, y: 85, size: 120 },
    barcode: { x: 75, y: 87, size: 220 }
  });

  const [dragState, setDragState] = useState({ active: false, element: null });
  const containerRef = useRef(null);

  useEffect(() => {
    fetchTemplates();
  }, []);

  const fetchTemplates = async () => {
    setLoading(true);
    try {
      const res = await apiFetch('/admin/templates.php');
      const data = await res.json();
      if (data.success) {
        setTemplates(data.templates);
        if (data.templates.length > 0 && !activeTemplate) {
          selectTemplate(data.templates[0]);
        }
      }
    } catch (err) {
      console.error('Failed to load templates:', err);
    } finally {
      setLoading(false);
    }
  };

  const selectTemplate = (tpl) => {
    setActiveTemplate(tpl);
    if (tpl.settings) {
      setSettings({
        name: tpl.settings.name || { x: 50, y: 42, size: 28, color: '#1e293b', align: 'center' },
        course: tpl.settings.course || { x: 50, y: 56, size: 20, color: '#6366f1', align: 'center' },
        date: tpl.settings.date || { x: 30, y: 75, size: 14, color: '#64748b', align: 'center' },
        cert_id: tpl.settings.cert_id || { x: 70, y: 75, size: 12, color: '#94a3b8', align: 'center' },
        qr_code: tpl.settings.qr_code || { x: 12, y: 85, size: 120 },
        barcode: tpl.settings.barcode || { x: 75, y: 87, size: 220 }
      });
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setImageFile(e.target.files[0]);
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!title.trim() || !imageFile) return;

    setUploading(true);
    const formData = new FormData();
    formData.append('title', title);
    formData.append('image', imageFile);
    // Send default settings stringified
    formData.append('settings', JSON.stringify(settings));

    try {
      const res = await apiFetch('/admin/templates.php', {
        method: 'POST',
        body: formData
      });
      const data = await res.json();

      if (data.success) {
        setTitle('');
        setImageFile(null);
        // Clear file input
        const fileInput = document.getElementById('template-file');
        if (fileInput) fileInput.value = '';
        
        await fetchTemplates();
        selectTemplate(data.template);
      } else {
        alert(data.message || 'Upload failed');
      }
    } catch (err) {
      alert('Error uploading template.');
    } finally {
      setUploading(false);
    }
  };

  const handleSaveSettings = async () => {
    if (!activeTemplate) return;
    setSaving(true);

    const formData = new FormData();
    formData.append('title', activeTemplate.title);
    formData.append('settings', JSON.stringify(settings));

    try {
      // In our PHP backend, we can check if POST request has an ID, or since we uploaded templates,
      // let's just make a POST to templates.php with settings. 
      // Wait, let's write a quick update functionality or we can reuse templates POST if we pass template id.
      // Wait! Let's check templates.php: it only creates.
      // Let's modify templates.php in our thought process or make a quick change to allow template updates!
      // In templates.php, we didn't handle update. Let's send it to an update helper or let's support PUT/POST update.
      // Ah! We can easily use a PUT method or add template ID to POST to update it.
      // Let's update templates.php to handle UPDATE templates if an ID is passed.
      // Let's first make sure we can handle template settings update in the backend!
      // Let's write the fetch update code.
      const res = await apiFetch(`/admin/templates.php?action=update&id=${activeTemplate.id}`, {
        method: 'POST', // standard PHP handles POST easiest
        body: JSON.stringify({ settings })
      });
      const data = await res.json();
      if (data.success) {
        alert('Template positioning saved successfully!');
        fetchTemplates();
      } else {
        alert(data.message || 'Failed to save settings');
      }
    } catch (err) {
      alert('Error saving template coordinates.');
    } finally {
      setSaving(false);
    }
  };

  // Draggable Mouse Events
  const handleMouseDown = (e, key) => {
    e.preventDefault();
    setSelectedElement(key);
    setDragState({ active: true, element: key });
  };

  const handleMouseMove = (e) => {
    if (!dragState.active || !containerRef.current) return;

    const rect = containerRef.current.getBoundingClientRect();
    let x = e.clientX - rect.left;
    let y = e.clientY - rect.top;

    let pctX = (x / rect.width) * 100;
    let pctY = (y / rect.height) * 100;

    // Boundary constraints
    pctX = Math.max(0, Math.min(100, pctX));
    pctY = Math.max(0, Math.min(100, pctY));

    updateCoordinates(dragState.element, pctX, pctY);
  };

  const handleMouseUp = () => {
    if (dragState.active) {
      setDragState({ active: false, element: null });
    }
  };

  const updateCoordinates = (key, x, y) => {
    setSettings(prev => ({
      ...prev,
      [key]: {
        ...prev[key],
        x: Math.round(x * 10) / 10,
        y: Math.round(y * 10) / 10
      }
    }));
  };

  const handleSettingChange = (key, field, value) => {
    setSettings(prev => ({
      ...prev,
      [key]: {
        ...prev[key],
        [field]: value
      }
    }));
  };

  const selectedConfig = settings[selectedElement];

  return (
    <div className="dashboard-container">
      <AdminSidebar />

      <main className="dashboard-main" onMouseMove={handleMouseMove} onMouseUp={handleMouseUp} onMouseLeave={handleMouseUp}>
        <header style={{ marginBottom: '35px', display: 'flex', justifyContent: 'between', alignItems: 'center' }}>
          <div>
            <h1 style={{ fontSize: '2.2rem', fontWeight: 800 }} className="gradient-text">Template Builder</h1>
            <p style={{ color: 'var(--text-secondary)' }}>Upload your certificate backgrounds and position texts visually.</p>
          </div>
          {activeTemplate && (
            <button className="gradient-btn" onClick={handleSaveSettings} disabled={saving}>
              {saving ? <Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} /> : <Save size={18} />}
              Save Template
            </button>
          )}
        </header>

        <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: '30px', alignItems: 'start' }}>
          
          {/* Left Column: List & Upload */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '25px' }}>
            {/* Upload Template Panel */}
            <div className="glass-panel" style={{ padding: '25px' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '15px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Plus size={18} style={{ color: 'var(--primary)' }} /> Add New Template
              </h3>
              
              <form onSubmit={handleUpload} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Template Name</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    placeholder="e.g. Excellence Award" 
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Background Image (PNG/JPG)</label>
                  <div style={{ position: 'relative' }}>
                    <input 
                      id="template-file"
                      type="file" 
                      accept="image/png, image/jpeg" 
                      onChange={handleFileChange}
                      required
                      style={{ display: 'none' }}
                    />
                    <label 
                      htmlFor="template-file"
                      className="form-input"
                      style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'center', 
                        gap: '10px', 
                        cursor: 'pointer',
                        background: 'rgba(255,255,255,0.03)',
                        borderStyle: 'dashed'
                      }}
                    >
                      <Upload size={16} /> 
                      {imageFile ? imageFile.name.substring(0, 20) : 'Choose Image'}
                    </label>
                  </div>
                </div>

                <button type="submit" className="gradient-btn" style={{ padding: '10px' }} disabled={uploading}>
                  {uploading ? <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} /> : 'Upload'}
                </button>
              </form>
            </div>

            {/* Templates List */}
            <div className="glass-panel" style={{ padding: '25px' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '15px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Layout size={18} style={{ color: 'var(--secondary)' }} /> Saved Templates
              </h3>
              
              {loading ? (
                <div style={{ textAlign: 'center', padding: '20px 0', color: 'var(--text-muted)' }}>
                  Loading templates...
                </div>
              ) : templates.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '20px 0', color: 'var(--text-muted)' }}>
                  No templates uploaded yet.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxH: '250px', overflowY: 'auto' }}>
                  {templates.map((tpl) => (
                    <div 
                      key={tpl.id}
                      onClick={() => selectTemplate(tpl)}
                      style={{
                        padding: '12px',
                        borderRadius: 'var(--radius-sm)',
                        background: activeTemplate?.id === tpl.id ? 'rgba(99,102,241,0.15)' : 'rgba(255,255,255,0.02)',
                        border: activeTemplate?.id === tpl.id ? '1px solid var(--primary)' : '1px solid rgba(255,255,255,0.05)',
                        cursor: 'pointer',
                        transition: 'all 0.2s',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px'
                      }}
                    >
                      <img 
                        src={`${FILE_BASE}${tpl.image_path}`} 
                        alt={tpl.title}
                        style={{ width: '45px', height: '30px', objectFit: 'cover', borderRadius: '4px', border: '1px solid rgba(255,255,255,0.1)' }}
                      />
                      <span style={{ fontSize: '0.875rem', fontWeight: 600, color: activeTemplate?.id === tpl.id ? 'var(--text-primary)' : 'var(--text-secondary)' }}>
                        {tpl.title}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Visual Editor & Inspector */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '25px' }}>
            {activeTemplate ? (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 280px', gap: '25px', alignItems: 'start' }}>
                
                {/* Visual Canvas */}
                <div className="glass-panel" style={{ padding: '20px', textAlign: 'center' }}>
                  <div style={{ marginBottom: '12px', display: 'flex', justifyContent: 'between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                      Drag text elements to position them on the template
                    </span>
                  </div>

                  <div 
                    ref={containerRef}
                    style={{
                      position: 'relative',
                      width: '100%',
                      background: '#04060a',
                      borderRadius: '8px',
                      overflow: 'hidden',
                      border: '1px solid rgba(255,255,255,0.1)',
                      lineHeight: 0
                    }}
                  >
                    <img 
                      src={`${FILE_BASE}${activeTemplate.image_path}`} 
                      alt="Canvas"
                      style={{ width: '100%', height: 'auto', pointerEvents: 'none', userSelect: 'none' }}
                    />

                    {/* Draggable Name badge */}
                    <div 
                      onMouseDown={(e) => handleMouseDown(e, 'name')}
                      style={{
                        position: 'absolute',
                        left: `${settings.name.x}%`,
                        top: `${settings.name.y}%`,
                        transform: settings.name.align === 'center' ? 'translate(-50%, -50%)' : 'translate(0, -50%)',
                        color: settings.name.color,
                        fontSize: `calc(${settings.name.size}px * 0.5)`, // Scaled down for screen editor
                        fontFamily: 'var(--font-serif)',
                        fontWeight: 'bold',
                        cursor: 'move',
                        padding: '4px 8px',
                        border: selectedElement === 'name' ? '2px dashed var(--primary)' : '1px dashed transparent',
                        borderRadius: '4px',
                        background: selectedElement === 'name' ? 'rgba(99, 102, 241, 0.1)' : 'transparent',
                        userSelect: 'none',
                        lineHeight: 1,
                        whiteSpace: 'nowrap'
                      }}
                    >
                      Recipient Name
                    </div>

                    {/* Draggable Course badge */}
                    <div 
                      onMouseDown={(e) => handleMouseDown(e, 'course')}
                      style={{
                        position: 'absolute',
                        left: `${settings.course.x}%`,
                        top: `${settings.course.y}%`,
                        transform: settings.course.align === 'center' ? 'translate(-50%, -50%)' : 'translate(0, -50%)',
                        color: settings.course.color,
                        fontSize: `calc(${settings.course.size}px * 0.5)`,
                        fontFamily: 'var(--font-sans)',
                        fontWeight: 'bold',
                        cursor: 'move',
                        padding: '4px 8px',
                        border: selectedElement === 'course' ? '2px dashed var(--primary)' : '1px dashed transparent',
                        borderRadius: '4px',
                        background: selectedElement === 'course' ? 'rgba(99, 102, 241, 0.1)' : 'transparent',
                        userSelect: 'none',
                        lineHeight: 1,
                        whiteSpace: 'nowrap'
                      }}
                    >
                      Course Title
                    </div>

                    {/* Draggable Date badge */}
                    <div 
                      onMouseDown={(e) => handleMouseDown(e, 'date')}
                      style={{
                        position: 'absolute',
                        left: `${settings.date.x}%`,
                        top: `${settings.date.y}%`,
                        transform: settings.date.align === 'center' ? 'translate(-50%, -50%)' : 'translate(0, -50%)',
                        color: settings.date.color,
                        fontSize: `calc(${settings.date.size}px * 0.5)`,
                        fontFamily: 'var(--font-sans)',
                        cursor: 'move',
                        padding: '4px 8px',
                        border: selectedElement === 'date' ? '2px dashed var(--primary)' : '1px dashed transparent',
                        borderRadius: '4px',
                        background: selectedElement === 'date' ? 'rgba(99, 102, 241, 0.1)' : 'transparent',
                        userSelect: 'none',
                        lineHeight: 1,
                        whiteSpace: 'nowrap'
                      }}
                    >
                      {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                    </div>

                    {/* Draggable Cert ID badge */}
                    <div 
                      onMouseDown={(e) => handleMouseDown(e, 'cert_id')}
                      style={{
                        position: 'absolute',
                        left: `${settings.cert_id.x}%`,
                        top: `${settings.cert_id.y}%`,
                        transform: settings.cert_id.align === 'center' ? 'translate(-50%, -50%)' : 'translate(0, -50%)',
                        color: settings.cert_id.color,
                        fontSize: `calc(${settings.cert_id.size}px * 0.5)`,
                        fontFamily: 'var(--font-sans)',
                        cursor: 'move',
                        padding: '4px 8px',
                        border: selectedElement === 'cert_id' ? '2px dashed var(--primary)' : '1px dashed transparent',
                        borderRadius: '4px',
                        background: selectedElement === 'cert_id' ? 'rgba(99, 102, 241, 0.1)' : 'transparent',
                        userSelect: 'none',
                        lineHeight: 1,
                        whiteSpace: 'nowrap'
                      }}
                    >
                      CERT-2026-X7Y8Z9
                    </div>

                    {/* Draggable QR Code */}
                    <div 
                      onMouseDown={(e) => handleMouseDown(e, 'qr_code')}
                      style={{
                        position: 'absolute',
                        left: `${settings.qr_code?.x ?? 12}%`,
                        top: `${settings.qr_code?.y ?? 85}%`,
                        transform: 'translate(-50%, -50%)',
                        width: `${(settings.qr_code?.size ?? 120) * 0.5}px`, // scaled for editor
                        height: `${(settings.qr_code?.size ?? 120) * 0.5}px`,
                        border: selectedElement === 'qr_code' ? '2px dashed var(--primary)' : '1px dashed rgba(255,255,255,0.4)',
                        borderRadius: '4px',
                        background: selectedElement === 'qr_code' ? 'rgba(99, 102, 241, 0.15)' : 'rgba(255,255,255,0.05)',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'move',
                        userSelect: 'none',
                        lineHeight: 1
                      }}
                    >
                      <span style={{ fontSize: '0.65rem', fontWeight: 'bold', color: 'var(--text-primary)' }}>QR CODE</span>
                      <span style={{ fontSize: '0.5rem', color: 'var(--text-muted)', marginTop: '2px' }}>{(settings.qr_code?.size ?? 120)}px</span>
                    </div>

                    {/* Draggable Barcode */}
                    <div 
                      onMouseDown={(e) => handleMouseDown(e, 'barcode')}
                      style={{
                        position: 'absolute',
                        left: `${settings.barcode?.x ?? 75}%`,
                        top: `${settings.barcode?.y ?? 87}%`,
                        transform: 'translate(-50%, -50%)',
                        width: `${(settings.barcode?.size ?? 220) * 0.5}px`,
                        height: '35px',
                        border: selectedElement === 'barcode' ? '2px dashed var(--primary)' : '1px dashed rgba(255,255,255,0.4)',
                        borderRadius: '4px',
                        background: selectedElement === 'barcode' ? 'rgba(99, 102, 241, 0.15)' : 'rgba(255,255,255,0.05)',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'move',
                        userSelect: 'none',
                        lineHeight: 1
                      }}
                    >
                      <span style={{ fontSize: '0.65rem', fontWeight: 'bold', color: 'var(--text-primary)' }}>BARCODE</span>
                      <span style={{ fontSize: '0.5rem', color: 'var(--text-muted)', marginTop: '2px' }}>{(settings.barcode?.size ?? 220)}px</span>
                    </div>
                  </div>
                </div>

                {/* Properties Inspector */}
                <div className="glass-panel" style={{ padding: '25px' }}>
                  <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Sliders size={18} style={{ color: 'var(--primary)' }} /> Inspector
                  </h3>

                  <div style={{ marginBottom: '20px' }}>
                    <label className="form-label">Editing Element</label>
                    <select 
                      className="form-input" 
                      value={selectedElement} 
                      onChange={(e) => setSelectedElement(e.target.value)}
                    >
                      <option value="name">Recipient Name</option>
                      <option value="course">Course Title</option>
                      <option value="date">Issue Date</option>
                      <option value="cert_id">Certificate ID</option>
                      <option value="qr_code">QR Code Area</option>
                      <option value="barcode">Barcode Area</option>
                    </select>
                  </div>

                  <hr style={{ border: 'none', borderTop: '1px solid var(--border-color)', margin: '20px 0' }} />

                  {selectedConfig && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                      <div>
                        <label className="form-label" style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <span>{selectedElement === 'qr_code' || selectedElement === 'barcode' ? 'Size / Width' : 'Font Size'}</span>
                          <span style={{ fontWeight: 600, color: 'var(--primary)' }}>{selectedConfig.size}px</span>
                        </label>
                        <input 
                          type="range" 
                          min={selectedElement === 'barcode' ? 100 : (selectedElement === 'qr_code' ? 60 : 10)} 
                          max={selectedElement === 'barcode' ? 400 : (selectedElement === 'qr_code' ? 250 : 80)} 
                          className="form-input"
                          style={{ padding: 0, height: '6px', background: '#1e293b' }}
                          value={selectedConfig.size} 
                          onChange={(e) => handleSettingChange(selectedElement, 'size', parseInt(e.target.value))}
                        />
                      </div>

                      {selectedElement !== 'qr_code' && selectedElement !== 'barcode' && (
                        <>
                          <div>
                            <label className="form-label" style={{ display: 'flex', justifyContent: 'space-between' }}>
                              <span>Color</span>
                              <span style={{ fontFamily: 'monospace' }}>{selectedConfig.color}</span>
                            </label>
                            <div style={{ display: 'flex', gap: '8px' }}>
                              <input 
                                type="color" 
                                style={{ width: '40px', height: '40px', border: 'none', outline: 'none', background: 'none', cursor: 'pointer' }}
                                value={selectedConfig.color} 
                                onChange={(e) => handleSettingChange(selectedElement, 'color', e.target.value)}
                              />
                              <input 
                                type="text" 
                                className="form-input" 
                                style={{ flex: 1 }}
                                value={selectedConfig.color} 
                                onChange={(e) => handleSettingChange(selectedElement, 'color', e.target.value)}
                              />
                            </div>
                          </div>

                          <div>
                            <label className="form-label">Alignment</label>
                            <div style={{ display: 'flex', gap: '5px' }}>
                              <button 
                                className="form-input" 
                                style={{ 
                                  flex: 1, 
                                  display: 'flex', 
                                  justifyContent: 'center', 
                                  alignItems: 'center',
                                  background: selectedConfig.align === 'left' ? 'var(--primary)' : 'rgba(255,255,255,0.03)'
                                }}
                                onClick={() => handleSettingChange(selectedElement, 'align', 'left')}
                              >
                                <AlignLeft size={16} />
                              </button>
                              <button 
                                className="form-input" 
                                style={{ 
                                  flex: 1, 
                                  display: 'flex', 
                                  justifyContent: 'center', 
                                  alignItems: 'center',
                                  background: selectedConfig.align === 'center' ? 'var(--primary)' : 'rgba(255,255,255,0.03)'
                                }}
                                onClick={() => handleSettingChange(selectedElement, 'align', 'center')}
                              >
                                <AlignCenter size={16} />
                              </button>
                            </div>
                          </div>
                        </>
                      )}

                      <div>
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                          Coordinates: X: {selectedConfig.x}%, Y: {selectedConfig.y}%
                        </span>
                      </div>
                    </div>
                  )}

                </div>

              </div>
            ) : (
              <div className="glass-panel flex-center" style={{ padding: '80px', flexDirection: 'column', gap: '15px' }}>
                <Layout size={48} style={{ color: 'var(--text-muted)' }} />
                <p style={{ color: 'var(--text-secondary)' }}>Select an existing template or upload one to get started.</p>
              </div>
            )}
          </div>

        </div>
      </main>
    </div>
  );
}
