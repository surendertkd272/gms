import React, { useState, useMemo, useCallback } from 'react';
import { TemplateFieldType, type Template, type TemplateField, type ToastType } from '../types';
import { Rnd } from 'react-rnd';
import { TrashIcon, PlusIcon, AlignLeftIcon, AlignCenterIcon, AlignRightIcon } from './Icons';

// Mock UUID generator since we can't add new dependencies.
const uuidv4 = () => Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);

// FIX: Define a local sample record for previewing templates, as it's no longer exported from mockData.
const sampleRecordForPreview = {
  name: 'Jane Doe (Sample)',
  role: 'Athlete',
  department: 'Equestrian Team A',
  accessAreas: 'All Zones, Stables',
  event: 'Grand Prix 2024',
  validity: '2024-12-31',
};


interface TemplateDesignerProps {
  templates: Template[];
  setTemplates: (templates: Template[]) => void;
  showToast: (message: string, type: ToastType) => void;
}

const defaultField: Omit<TemplateField, 'id' | 'type' | 'x' | 'y'> = {
  width: 150,
  height: 30,
  fontSize: 14,
  fontWeight: 'normal',
  textAlign: 'left',
  color: '#000000',
  fontFamily: 'Arial',
  paddingTop: 5,
  paddingBottom: 5,
  paddingLeft: 5,
  paddingRight: 5,
};

const TemplateDesigner: React.FC<TemplateDesignerProps> = ({ templates, setTemplates, showToast }) => {
  const [selectedTemplateId, setSelectedTemplateId] = useState<string | null>(templates.length > 0 ? templates[0].id : null);
  const [selectedFieldIds, setSelectedFieldIds] = useState<string[]>([]);

  const selectedTemplate = useMemo(() => templates.find(t => t.id === selectedTemplateId), [templates, selectedTemplateId]);
  const activeField = useMemo(() => {
    if (!selectedTemplate || selectedFieldIds.length !== 1) return null;
    return selectedTemplate.fields.find(f => f.id === selectedFieldIds[0]);
  }, [selectedTemplate, selectedFieldIds]);

  const updateTemplate = useCallback((updatedTemplate: Template) => {
    setTemplates(templates.map(t => t.id === updatedTemplate.id ? updatedTemplate : t));
  }, [templates, setTemplates]);

  const handleNewTemplate = () => {
    const newTemplate: Template = {
      id: uuidv4(),
      name: `New Template ${templates.length + 1}`,
      backgroundImage: '',
      width: 323, // credit card size in pixels at 96dpi (approx)
      height: 204,
      fields: [],
    };
    setTemplates([...templates, newTemplate]);
    setSelectedTemplateId(newTemplate.id);
    setSelectedFieldIds([]);
  };

  const handleTemplateChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    if (!selectedTemplate) return;
    const { name, value } = e.target;

    if (name === 'name') {
      const trimmedValue = value.trim();
      if (trimmedValue === '') {
        showToast('Template name cannot be empty.', 'error');
        return; 
      }
      if (templates.some(t => t.id !== selectedTemplate.id && t.name.toLowerCase() === trimmedValue.toLowerCase())) {
        showToast('A template with this name already exists.', 'error');
        return;
      }
    }
    
    updateTemplate({ ...selectedTemplate, [name]: name === 'width' || name === 'height' ? parseInt(value, 10) : value });
  };
  
  const handleBgImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!selectedTemplate || !e.target.files?.[0]) return;
    const file = e.target.files[0];
    const reader = new FileReader();
    reader.onload = (event) => {
        if (event.target?.result) {
            updateTemplate({ ...selectedTemplate, backgroundImage: event.target.result as string });
        }
    };
    reader.readAsDataURL(file);
  };

  const handleDeleteTemplate = () => {
    if (!selectedTemplateId) return;
    if (window.confirm('Are you sure you want to delete this template?')) {
        setTemplates(templates.filter(t => t.id !== selectedTemplateId));
        setSelectedTemplateId(null);
        setSelectedFieldIds([]);
        showToast('Template deleted.', 'success');
    }
  };

  const handleAddField = (type: TemplateFieldType) => {
    if (!selectedTemplate) return;
    const newField: TemplateField = {
      ...defaultField,
      id: uuidv4(),
      type,
      x: 10,
      y: 10,
    };
    updateTemplate({ ...selectedTemplate, fields: [...selectedTemplate.fields, newField] });
    setSelectedFieldIds([newField.id]);
  };

  const handleFieldChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    if (!selectedTemplate || !activeField) return;
    const { name, value } = e.target;
    const updatedField = { ...activeField, [name]: name.includes('fontSize') || name.includes('padding') ? parseInt(value) : value };
    const updatedFields = selectedTemplate.fields.map(f => f.id === activeField.id ? updatedField : f);
    updateTemplate({ ...selectedTemplate, fields: updatedFields });
  };

  const handleDeleteField = () => {
    if (!selectedTemplate || selectedFieldIds.length === 0) return;
    const updatedFields = selectedTemplate.fields.filter(f => !selectedFieldIds.includes(f.id));
    updateTemplate({ ...selectedTemplate, fields: updatedFields });
    setSelectedFieldIds([]);
  };
  
  const handleAlign = (alignment: 'left' | 'center' | 'right') => {
    if (!selectedTemplate || selectedFieldIds.length === 0) return;

    const selectedFields = selectedTemplate.fields.filter(f => selectedFieldIds.includes(f.id));
    let updatedFields = [...selectedTemplate.fields];

    if (selectedFieldIds.length === 1) {
        // Align single field to canvas
        const field = selectedFields[0];
        let newX = field.x;
        if (alignment === 'left') newX = 0;
        if (alignment === 'center') newX = (selectedTemplate.width - field.width) / 2;
        if (alignment === 'right') newX = selectedTemplate.width - field.width;
        
        updatedFields = updatedFields.map(f => f.id === field.id ? { ...f, x: newX } : f);
    } else {
        // Align multiple fields to the first selected item (anchor)
        const anchorField = selectedFields.find(f => f.id === selectedFieldIds[0]);
        if (!anchorField) return;

        updatedFields = updatedFields.map(field => {
            if (!selectedFieldIds.includes(field.id)) return field;
            
            let newX = field.x;
            if (alignment === 'left') {
                newX = anchorField.x;
            } else if (alignment === 'center') {
                const anchorCenterX = anchorField.x + anchorField.width / 2;
                newX = anchorCenterX - field.width / 2;
            } else if (alignment === 'right') {
                const anchorRightX = anchorField.x + anchorField.width;
                newX = anchorRightX - field.width;
            }
            return { ...field, x: newX };
        });
    }

    updateTemplate({ ...selectedTemplate, fields: updatedFields });
  };

  const renderFieldValue = (field: TemplateField) => {
     switch (field.type) {
      case TemplateFieldType.PHOTO: return <div className="w-full h-full bg-gray-200 flex items-center justify-center text-gray-500 text-sm">Photo</div>;
      case TemplateFieldType.QR_CODE: return <div className="w-full h-full bg-gray-200 flex items-center justify-center text-gray-500 text-sm">QR</div>;
      case TemplateFieldType.NAME: return sampleRecordForPreview.name;
      case TemplateFieldType.ROLE: return sampleRecordForPreview.role;
      case TemplateFieldType.DEPARTMENT: return sampleRecordForPreview.department;
      case TemplateFieldType.ACCESS_AREAS: return sampleRecordForPreview.accessAreas;
      case TemplateFieldType.EVENT: return sampleRecordForPreview.event;
      case TemplateFieldType.VALIDITY: return sampleRecordForPreview.validity;
      case TemplateFieldType.CUSTOM_TEXT: return field.customLabel || 'Custom Text';
      default: return field.type;
    }
  };
  
  return (
    <div className="flex h-full bg-gray-50">
      {/* Left Panel: Template List */}
      <div className="w-64 bg-white border-r flex flex-col">
        <div className="p-4 border-b">
          <h2 className="text-lg font-semibold">Templates</h2>
        </div>
        <div className="flex-grow overflow-y-auto">
          {templates.map(t => (
            <button key={t.id} onClick={() => { setSelectedTemplateId(t.id); setSelectedFieldIds([]); }}
              className={`w-full text-left px-4 py-2 text-sm ${selectedTemplateId === t.id ? 'bg-blue-100 text-blue-700' : 'hover:bg-gray-100'}`}>
              {t.name}
            </button>
          ))}
        </div>
        <div className="p-4 border-t">
          <button onClick={handleNewTemplate} className="w-full bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 text-sm flex items-center justify-center gap-2">
            <PlusIcon className="w-4 h-4" /> New Template
          </button>
        </div>
      </div>

      {/* Main Panel: Designer */}
      <div className="flex-1 flex flex-col">
        {selectedTemplate ? (
          <div className="flex-1 flex overflow-hidden">
            {/* Center: Canvas */}
            <main className="flex-1 p-8 overflow-auto bg-gray-200 flex flex-col justify-center items-center" onClick={() => setSelectedFieldIds([])}>
                {/* Alignment Toolbar */}
                {selectedFieldIds.length > 0 && (
                    <div className="mb-4 bg-white p-1 rounded-md shadow-md flex gap-1">
                        <button onClick={(e) => { e.stopPropagation(); handleAlign('left'); }} title="Align Left" className="p-2 hover:bg-gray-100 rounded"> <AlignLeftIcon className="w-5 h-5" /> </button>
                        <button onClick={(e) => { e.stopPropagation(); handleAlign('center'); }} title="Align Center" className="p-2 hover:bg-gray-100 rounded"> <AlignCenterIcon className="w-5 h-5" /> </button>
                        <button onClick={(e) => { e.stopPropagation(); handleAlign('right'); }} title="Align Right" className="p-2 hover:bg-gray-100 rounded"> <AlignRightIcon className="w-5 h-5" /> </button>
                    </div>
                )}
                <div 
                    id="id-card-canvas"
                    className="relative shadow-lg"
                    style={{
                        width: `${selectedTemplate.width}px`,
                        height: `${selectedTemplate.height}px`,
                        backgroundImage: `url(${selectedTemplate.backgroundImage})`,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                        backgroundColor: 'white'
                    }}
                >
                    {selectedTemplate.fields.map(field => (
                        <Rnd
                            key={field.id}
                            size={{ width: field.width, height: field.height }}
                            position={{ x: field.x, y: field.y }}
                            onDragStop={(e, d) => {
                                const updatedFields = selectedTemplate.fields.map(f => f.id === field.id ? { ...f, x: d.x, y: d.y } : f);
                                updateTemplate({ ...selectedTemplate, fields: updatedFields });
                            }}
                            onResizeStop={(e, direction, ref, delta, position) => {
                                const updatedFields = selectedTemplate.fields.map(f => f.id === field.id ? { ...f, width: parseInt(ref.style.width, 10), height: parseInt(ref.style.height, 10), ...position } : f);
                                updateTemplate({ ...selectedTemplate, fields: updatedFields });
                            }}
                            onClick={(e: any) => {
                                e.stopPropagation();
                                if (e.shiftKey) {
                                    setSelectedFieldIds(prev => prev.includes(field.id) ? prev.filter(id => id !== field.id) : [...prev, field.id]);
                                } else {
                                    setSelectedFieldIds([field.id]);
                                }
                            }}
                            bounds="parent"
                            className={`border-2 ${selectedFieldIds.includes(field.id) ? 'border-blue-500' : 'border-transparent hover:border-blue-300 hover:border-dashed'}`}
                        >
                            <div style={{
                                width: '100%',
                                height: '100%',
                                fontSize: `${field.fontSize}px`,
                                fontWeight: field.fontWeight,
                                color: field.color,
                                fontFamily: field.fontFamily,
                                textAlign: field.textAlign,
                                paddingTop: `${field.paddingTop}px`,
                                paddingBottom: `${field.paddingBottom}px`,
                                paddingLeft: `${field.paddingLeft}px`,
                                paddingRight: `${field.paddingRight}px`,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: field.textAlign === 'center' ? 'center' : field.textAlign === 'right' ? 'flex-end' : 'flex-start',
                                boxSizing: 'border-box',
                                overflow: 'hidden',
                                wordBreak: 'break-word',
                                whiteSpace: 'nowrap',
                            }}>
                                {renderFieldValue(field)}
                            </div>
                        </Rnd>
                    ))}
                </div>
            </main>

            {/* Right Panel: Properties */}
            <aside className="w-80 bg-white border-l flex flex-col">
              <div className="p-4 border-b">
                <h3 className="text-lg font-semibold">{activeField ? 'Field Properties' : 'Template Properties'}</h3>
              </div>
              <div className="flex-grow overflow-y-auto p-4 space-y-4 text-sm">
                {activeField ? (
                  /* Field Properties Form */
                  <div>
                    <div className="mb-2">
                        <label className="font-semibold block">Field Type</label>
                        <p className="text-gray-700">{activeField.type}</p>
                    </div>
                    {activeField.type === TemplateFieldType.CUSTOM_TEXT && (
                         <div className="mb-2">
                            <label htmlFor="customLabel" className="font-semibold block">Custom Label</label>
                            <input type="text" id="customLabel" name="customLabel" value={activeField.customLabel || ''} onChange={handleFieldChange} className="w-full p-1 border rounded" />
                         </div>
                    )}
                    <div className="mb-2">
                        <label htmlFor="fontSize" className="font-semibold block">Font Size (px)</label>
                        <input type="number" id="fontSize" name="fontSize" value={activeField.fontSize} onChange={handleFieldChange} className="w-full p-1 border rounded" />
                    </div>
                    <div className="mb-2">
                        <label htmlFor="fontWeight" className="font-semibold block">Font Weight</label>
                        <select id="fontWeight" name="fontWeight" value={activeField.fontWeight} onChange={handleFieldChange} className="w-full p-1 border rounded bg-white">
                            <option value="normal">Normal</option>
                            <option value="bold">Bold</option>
                        </select>
                    </div>
                    <div className="mb-2">
                        <label htmlFor="textAlign" className="font-semibold block">Text Align</label>
                        <select id="textAlign" name="textAlign" value={activeField.textAlign} onChange={handleFieldChange} className="w-full p-1 border rounded bg-white">
                            <option value="left">Left</option>
                            <option value="center">Center</option>
                            <option value="right">Right</option>
                        </select>
                    </div>
                    <div className="mb-2">
                        <label htmlFor="color" className="font-semibold block">Color</label>
                        <input type="color" id="color" name="color" value={activeField.color} onChange={handleFieldChange} className="w-full p-1 border rounded" />
                    </div>
                     <div className="mb-2">
                        <label htmlFor="fontFamily" className="font-semibold block">Font Family</label>
                        <input type="text" id="fontFamily" name="fontFamily" value={activeField.fontFamily} onChange={handleFieldChange} className="w-full p-1 border rounded" />
                    </div>
                    <button onClick={handleDeleteField} className="w-full mt-4 bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600 text-sm flex items-center justify-center gap-2">
                      <TrashIcon className="w-4 h-4" /> Delete Field
                    </button>
                  </div>
                ) : (
                  /* Template Properties Form */
                  <div>
                    <div className="mb-2">
                        <label htmlFor="name" className="font-semibold block">Template Name</label>
                        <input type="text" id="name" name="name" value={selectedTemplate.name} onChange={handleTemplateChange} className="w-full p-1 border rounded" />
                    </div>
                    <div className="grid grid-cols-2 gap-2 mb-2">
                        <div>
                            <label htmlFor="width" className="font-semibold block">Width (px)</label>
                            <input type="number" id="width" name="width" value={selectedTemplate.width} onChange={handleTemplateChange} className="w-full p-1 border rounded" />
                        </div>
                        <div>
                            <label htmlFor="height" className="font-semibold block">Height (px)</label>
                            <input type="number" id="height" name="height" value={selectedTemplate.height} onChange={handleTemplateChange} className="w-full p-1 border rounded" />
                        </div>
                    </div>
                    <div className="mb-4">
                        <label className="font-semibold block mb-1">Background Image</label>
                        <input type="file" accept="image/*" onChange={handleBgImageChange} className="w-full text-xs" />
                         {selectedTemplate.backgroundImage && <img src={selectedTemplate.backgroundImage} alt="preview" className="mt-2 rounded border max-w-full h-auto" />}
                    </div>
                    <div className="mb-4 border-t pt-4">
                        <h4 className="font-semibold mb-2">Add New Field</h4>
                        <div className="grid grid-cols-2 gap-2">
                            {/* FIX: Correctly map over enum values and cast them for the handler, resolving a typing error. */}
                            {(Object.values(TemplateFieldType) as TemplateFieldType[]).map(type => (
                                <button key={type} onClick={() => handleAddField(type)} className="bg-gray-200 hover:bg-gray-300 text-gray-800 p-2 rounded text-xs">{type}</button>
                            ))}
                        </div>
                    </div>
                     {selectedFieldIds.length > 0 && (
                        <button onClick={handleDeleteField} className="w-full mt-4 bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600 text-sm flex items-center justify-center gap-2">
                          <TrashIcon className="w-4 h-4" /> Delete {selectedFieldIds.length} Field(s)
                        </button>
                    )}
                    {selectedFieldIds.length === 0 && (
                        <button onClick={handleDeleteTemplate} className="w-full mt-4 bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600 text-sm flex items-center justify-center gap-2">
                          <TrashIcon className="w-4 h-4" /> Delete Template
                        </button>
                    )}
                  </div>
                )}
              </div>
            </aside>
          </div>
        ) : (
          <div className="flex-1 flex items-center justify-center text-gray-500">
            <p>Select a template from the list, or create a new one to begin.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default TemplateDesigner;