import React, { useState, useId, useEffect } from 'react';
import { Progress, Text, Container, Group, Button, Stack, Box, ActionIcon, rem } from '@mantine/core';
import { IconTrash } from '@tabler/icons-react';
import { t } from 'i18next';
import styles from './FileReaderWithProgress.module.css';

interface FileUploadFormProps {
  onFileUpload?: (file: File | null, base64Data: string | null) => void;
  showError?: boolean;
}

function useIsMobile() {
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth <= 600);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);
  return isMobile;
}

function FileReaderWithProgress({ onFileUpload, showError = false }: FileUploadFormProps) {
  const inputId = useId();
  const [progress, setProgress] = useState<number>(0);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadInterval, setUploadInterval] = useState<NodeJS.Timeout | null>(null);
  const isMobile = useIsMobile();

  const handleFileChange = (file: File | null) => {
    if (!file) return;
    
    // Validate file type
    const validTypes = ['application/pdf', 'image/jpeg', 'image/jpg'];
    if (!validTypes.includes(file.type)) {
      alert('Please upload a valid file type (PDF, JPG, JPEG)');
      return;
    }

    // Validate file size (10MB)
    const maxSize = 10 * 1024 * 1024; // 10MB in bytes
    if (file.size > maxSize) {
      alert('File size must be less than 10MB');
      return;
    }

    setSelectedFile(file);
    setProgress(0);
    setIsUploading(true);

    const interval = setInterval(() => {
      setProgress((prev) => {
        const newProgress = prev + Math.random() * 50;
        if (newProgress >= 100) {
          clearInterval(interval);
          setIsUploading(false);

          const reader = new FileReader();
          reader.onload = (event) => {
            const base64Data = event.target?.result as string;
            if (onFileUpload) {
              onFileUpload(file, base64Data);
            }
          };
          reader.readAsDataURL(file);

          return 100;
        }
        return newProgress;
      });
    }, 100);

    setUploadInterval(interval);
  };

  const handleCancel = () => {
    if (uploadInterval) clearInterval(uploadInterval);
    setSelectedFile(null);
    setIsUploading(false);
    setProgress(0);
    if (onFileUpload) {
      onFileUpload(null, null);
    }
  };

  const handleDelete = () => {
    setSelectedFile(null);
    setIsUploading(false);
    setProgress(0);
    if (onFileUpload) {
      onFileUpload(null, null);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const file = e.dataTransfer.files[0];
    if (file) {
      handleFileChange(file);
    }
  };

  return (
    <Container fluid w="100%" p={0} my="md" bg={'#0000'}>
      <Text color="#415284" fz="14px" mb={17}>
        {t('Customer_order_acknowledgement_form_asterisk')}
      </Text>

      {!selectedFile && (
        <>
          {isMobile ? (
            <Box
              className={styles.mobileUploadBox}
              style={{
                border: `2px dashed ${showError ? '#E4002B' : '#ced4da'}`,
              }}
              onClick={() => document.getElementById(inputId)?.click()}
              onDragOver={handleDragOver}
              onDrop={handleDrop}
            >
              <strong className={styles.mobileUploadTitle}>
                {t('Choose_a_file_or_drag_and_drop_it_here')}
              </strong>
              <button className={styles.mobileUploadBtn}>{t('Upload')}</button>
              <ul className={styles.mobileUploadList}>
                <li>{t('File_supported')}</li>
                <li>{t('Maximum_size')}</li>
              </ul>
              <input
                id={inputId}
                type="file"
                hidden
                onChange={(e) => handleFileChange(e.target.files?.[0] || null)}
                accept="application/pdf,image/jpeg,image/jpg"
              />
            </Box>
          ) : (
            <Box
              style={{
                display: 'flex',
                border: `2px dashed ${showError ? '#E4002B' : '#ced4da'}`,
                borderRadius: 8,
                padding: 20,
                cursor: 'pointer',
                position: 'relative',
                height: '100px',
                alignItems: 'center',
                background: '#fff',
              }}
              onClick={() => document.getElementById(inputId)?.click()}
              onDragOver={handleDragOver}
              onDrop={handleDrop}
            >
              <div style={{ flex: 1, textAlign: 'left', display: 'flex', flexDirection: 'column', justifyContent: 'center', height: '100%' }}>
                <strong style={{ display: 'block', fontSize: '14px', marginBottom: '10px' }}>
                  {t('Choose_a_file_or_drag_and_drop_it_here')}
                </strong>
                <ul
                  style={{
                    fontWeight: 400,
                    fontSize: '14px',
                    color: '#444',
                    margin: 0,
                    paddingLeft: '18px',
                  }}
                >
                  <li>{t('File_supported')}</li>
                  <li>{t('Maximum_size')}</li>
                </ul>
              </div>
              <button
                style={{
                  alignSelf: 'center',
                  padding: '8px 28px',
                  border: '1px solid #1a2a6c',
                  borderRadius: '9999px',
                  backgroundColor: 'white',
                  color: '#1a2a6c',
                  cursor: 'pointer',
                  fontSize: '16px',
                  fontWeight: 500,
                  marginLeft: 24,
                }}
              >
                {t('Upload')}
              </button>
              <input
                id={inputId}
                type="file"
                hidden
                onChange={(e) => handleFileChange(e.target.files?.[0] || null)}
                accept="application/pdf,image/jpeg,image/jpg"
              />
            </Box>
          )}
          {showError && (
            <Text color="#E4002B" size="sm" mt={rem(16)}>
              {t('Please_upload_customer_order_acknowledgement_form')}
            </Text>
          )}
        </>
      )}

      {selectedFile && isUploading && (
        <Box
          style={{
            border: '1px solid #e0e0e0',
            borderRadius: 12,
            background: '#fff',
            boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
            padding: '20px 24px 16px 24px',
            width: '100%',
            minWidth: 240,
            margin: '0 auto',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <span
              className={styles.filenameEllipsis}
              style={{
                fontSize: 18,
                color: '#222',
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                lineHeight: '1.2',
                minHeight: '2.4em',
                verticalAlign: 'middle',
              }}
              title={selectedFile.name}
            >
              {selectedFile.name}
            </span>
            <button
              onClick={handleCancel}
              style={{
                background: 'none',
                border: 'none',
                color: '#2563eb',
                fontSize: 18,
                textDecoration: 'underline',
                cursor: 'pointer',
                padding: 0,
              }}
            >
              {t('Cancel')}
            </button>
          </div>
          <Progress
            value={progress}
            size="sm"
            radius="xl"
            styles={{
              bar: { backgroundColor: '#233876' },
              root: { backgroundColor: '#ededed' },
            }}
          />
        </Box>
      )}

      {selectedFile && !isUploading && (
        <Box
          style={{
            border: '1px solid #e0e0e0',
            borderRadius: 12,
            background: '#fff',
            boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
            padding: '20px 24px 16px 24px',
            width: '100%',
            margin: '0 auto',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <span
            className={styles.filenameEllipsis}
            style={{
              fontSize: 18,
              color: '#2563eb',
              textDecoration: 'underline',
              cursor: 'pointer',
              verticalAlign: 'middle',
              transition: 'color 0.2s',
            }}
            title={selectedFile.name}
          >
            {selectedFile.name}
          </span>
          <ActionIcon
            variant="subtle"
            color="gray"
            onClick={handleDelete}
            aria-label="Delete file"
            style={{ transition: 'color 0.2s' }}
            onMouseOver={e => (e.currentTarget.style.color = '#2563eb')}
            onMouseOut={e => (e.currentTarget.style.color = '')}
          >
            <IconTrash size="1.5rem" />
          </ActionIcon>
        </Box>
      )}
    </Container>
  );
}

export default FileReaderWithProgress;