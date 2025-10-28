import React from 'react';
import { Template, TemplateField, TemplateFieldType } from '../types';
import { UserIcon } from './Icons';

// This is a generic record type that the viewer will pass down.
// It's a mix of Rider and Accreditation data for display purposes.
interface DisplayRecord {
  id: string;
  name: string;
  [key: string]: any;
}

interface IdCardPreviewProps {
  template: Template;
  record: DisplayRecord;
}

const IdCardPreview: React.FC<IdCardPreviewProps> = ({ template, record }) => {
  const getFieldValue = (field: TemplateField, recordData: DisplayRecord): string => {
    // Simplified mapping for the refactored data model
    const keyMap: Partial<Record<TemplateFieldType, keyof DisplayRecord>> = {
        [TemplateFieldType.NAME]: 'name',
        [TemplateFieldType.ROLE]: 'role',
        [TemplateFieldType.ACCESS_AREAS]: 'accessAreas',
        [TemplateFieldType.EVENT]: 'event',
    };

    if (field.type === TemplateFieldType.CUSTOM_TEXT) {
        return field.customLabel || '';
    }

    const key = keyMap[field.type];
    if (key && recordData[key]) {
        return String(recordData[key]);
    }
    
    // Fallback for other potential fields
    const lowerCaseType = field.type.toLowerCase().replace(/\s+/g, '');
    if (recordData[lowerCaseType]) {
        return String(recordData[lowerCaseType]);
    }

    return '';
  };

  return (
    <div
      className="relative border shadow-lg overflow-hidden bg-white"
      style={{
        width: `${template.width}px`,
        height: `${template.height}px`,
        backgroundImage: `url(${template.backgroundImage})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      {template.fields.map((field) => {
        const fieldStyle: React.CSSProperties = {
          position: 'absolute',
          left: `${field.x}px`,
          top: `${field.y}px`,
          width: `${field.width}px`,
          height: `${field.height}px`,
          fontSize: `${field.fontSize}px`,
          fontWeight: field.fontWeight,
          textAlign: field.textAlign,
          color: field.color,
          fontFamily: field.fontFamily,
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
        };

        if (field.type === TemplateFieldType.PHOTO) {
          return (
            <div key={field.id} style={fieldStyle}>
              {record.photo ? (
                <img src={record.photo} alt={record.name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                  <UserIcon className="w-1/2 h-1/2 text-gray-400" />
                </div>
              )}
            </div>
          );
        }

        if (field.type === TemplateFieldType.QR_CODE) {
          return (
            <div key={field.id} style={{ ...fieldStyle, padding: '0' }}>
               <div className="w-full h-full p-1 box-border flex items-center justify-center">
                    {/* Using a static SVG as a placeholder for the QR code */}
                    <svg viewBox="0 0 37 37" style={{ width: '100%', height: '100%', imageRendering: 'pixelated' }}>
                        <path fill="#000" d="M0,0h7v7h-7z M1,1h5v5h-5z M2,2h3v3h-3z M0,9h1v1h-1z M0,10h1v1h-1z M0,12h1v1h-1z M0,13h1v1h-1z M0,14h1v1h-1z M1,8h1v1h-1z M1,10h1v1h-1z M1,14h1v1h-1z M2,8h1v1h-1z M2,9h1v1h-1z M2,10h1v1h-1z M2,11h1v1h-1z M2,12h1v1h-1z M2,13h1v1h-1z M2,14h1v1h-1z M3,8h1v1h-1z M3,10h1v1h-1z M3,12h1v1h-1z M3,14h1v1h-1z M4,9h1v1h-1z M4,11h1v1h-1z M4,13h1v1h-1z M5,8h1v1h-1z M5,12h1v1h-1z M6,9h1v1h-1z M6,10h1v1h-1z M6,13h1v1h-1z M6,14h1v1h-1z M8,0h1v1h-1z M8,2h1v1h-1z M8,3h1v1h-1z M8,5h1v1h-1z M8,6h1v1h-1z M9,1h1v1h-1z M9,4h1v1h-1z M9,6h1v1h-1z M10,1h1v1h-1z M10,3h1v1h-1z M10,5h1v1h-1z M11,0h1v1h-1z M11,4h1v1h-1z M12,2h1v1h-1z M12,5h1v1h-1z M13,0h1v1h-1z M13,2h1v1h-1z M13,3h1v1h-1z M13,6h1v1h-1z M14,1h1v1h-1z M14,4h1v1h-1z M14,5h1v1h-1z M18,0h7v7h-7z M19,1h5v5h-5z M20,2h3v3h-3z M18,9h1v1h-1z M18,11h1v1h-1z M18,12h1v1h-1z M19,10h1v1h-1z M19,13h1v1h-1z M20,9h1v1h-1z M20,10h1v1h-1z M20,11h1v1h-1z M20,14h1v1h-1z M21,8h1v1h-1z M21,12h1v1h-1z M22,9h1v1h-1z M22,11h1v1h-1z M22,13h1v1h-1z M22,14h1v1h-1z M23,10h1v1h-1z M23,14h1v1h-1z M24,8h1v1h-1z M24,10h1v1h-1z M24,11h1v1h-1z M24,12h1v1h-1z M26,0h7v7h-7z M27,1h5v5h-5z M28,2h3v3h-3z M26,8h1v1h-1z M26,10h1v1h-1z M26,13h1v1h-1z M27,9h1v1h-1z M27,11h1v1h-1z M27,12h1v1h-1z M27,14h1v1h-1z M28,11h1v1h-1z M29,8h1v1h-1z M29,10h1v1h-1z M29,12h1v1h-1z M29,14h1v1h-1z M30,9h1v1h-1z M30,13h1v1h-1z M31,10h1v1h-1z M31,12h1v1h-1z M32,8h1v1h-1z M32,9h1v1h-1z M32,11h1v1h-1z M32,14h1v1h-1z M0,18h7v7h-7z M1,19h5v5h-5z M2,20h3v3h-3z M0,26h1v1h-1z M0,28h1v1h-1z M0,30h1v1h-1z M0,32h1v1h-1z M1,27h1v1h-1z M1,29h1v1h-1z M1,31h1v1h-1z M1,33h1v1h-1z M2,26h1v1h-1z M2,28h1v1h-1z M2,30h1v1h-1z M2,32h1v1h-1z M3,27h1v1h-1z M3,29h1v1h-1z M3,31h1v1h-1z M3,33h1v1h-1z M4,26h1v1h-1z M4,28h1v1h-1z M4,30h1v1h-1z M4,32h1v1h-1z M5,27h1v1h-1z M5,29h1v1h-1z M5,31h1v1h-1z M5,33h1v1h-1z M6,26h1v1h-1z M6,28h1v1h-1z M6,30h1v1h-1z M6,32h1v1h-1z M8,18h1v1h-1z M8,19h1v1h-1z M8,20h1v1h-1z M8,22h1v1h-1z M8,23h1v1h-1z M8,24h1v1h-1z M8,25h1v1h-1z M8,26h1v1h-1z M8,27h1v1h-1z M8,29h1v1h-1z M8,30h1v1h-1z M8,31h1v1h-1z M8,33h1v1h-1z M8,34h1v1h-1z M8,35h1v1h-1z M8,36h1v1h-1z M9,21h1v1h-1z M9,28h1v1h-1z M9,32h1v1h-1z M10,18h1v1h-1z M10,20h1v1h-1z M10,23h1v1h-1z M10,24h1v1h-1z M10,27h1v1h-1z M10,28h1v1h-1z M10,29h1v1h-1z M10,31h1v1h-1z M10,34h1v1h-1z M10,35h1v1h-1z M11,19h1v1h-1z M11,21h1v1h-1z M11,22h1v1h-1z M11,25h1v1h-1z M11,30h1v1h-1z M11,32h1v1h-1z M11,36h1v1h-1z M12,18h1v1h-1z M12,19h1v1h-1z M12,21h1v1h-1z M12,23h1v1h-1z M12,26h1v1h-1z M12,28h1v1h-1z M12,31h1v1h-1z M12,33h1v1h-1z M12,34h1v1h-1z M13,20h1v1h-1z M13,22h1v1h-1z M13,24h1v1h-1z M13,25h1v1h-1z M13,27h1v1h-1z M13,29h1v1h-1z M13,32h1v1h-1z M13,35h1v1h-1z M13,36h1v1h-1z M14,18h1v1h-1z M14,21h1v1h-1z M14,26h1v1h-1z M14,28h1v1h-1z M14,30h1v1h-1z M14,33h1v1h-1z M14,36h1v1h-1z M15,19h1v1h-1z M15,20h1v1h-1z M15,22h1v1h-1z M15,23h1v1h-1z M15,24h1v1h-1z M15,25h1v1h-1z M15,27h1v1h-1z M15,29h1v1h-1z M15,31h1v1h-1z" />
                    </svg>
                </div>
            </div>
          );
        }

        return (
          <div key={field.id} style={fieldStyle}>
            {getFieldValue(field, record)}
          </div>
        );
      })}
    </div>
  );
};

// FIX: Add default export to make the component importable.
export default IdCardPreview;
