import React from 'react';
import { Text } from '@mantine/core';
import Anchor from './Anchor';

interface FileAttachmentProps {
  file?: { originalName: string; [key: string]: any }; // 單一檔案
  onFileClick?: (file: any) => Promise<void> | void;
  fontSize?: number;
  emptyText?: string;
}

const FileAttachment: React.FC<FileAttachmentProps> = ({
  file,
  onFileClick,
  fontSize = 14,
  emptyText = '- -',
}) => {
  const handleClick = async () => {
    if (file && onFileClick) {
      await onFileClick(file);
    }
  };

  if (!file) {
    return <Text fz="sm">{emptyText}</Text>;
  }

  return (
    <Anchor
      component="button"
      style={{ textAlign: 'left' }}
      type="button"
      fz={fontSize}
      onClick={handleClick}
    >
      {file.originalName}
    </Anchor>
  );
};

export default FileAttachment;
