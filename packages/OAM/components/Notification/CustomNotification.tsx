import { Notification, Text, getBreakpointValue, rem, em, useMantineTheme } from '@mantine/core';
import { IconExclamationMark } from '@tabler/icons-react';

interface CustomAlertProps {
  isVisible: boolean;
  onClose: () => void;
  title: string | JSX.Element;
  desc: string | JSX.Element;
}

export const CustomAlert = ({ isVisible, onClose, title, desc }: CustomAlertProps) => {
  const theme = useMantineTheme();

  if (!isVisible) return null;

  return (
    <Notification
      icon={<IconExclamationMark />}
      onClose={onClose}
      styles={() => ({
        root: {
          overflow: 'visible',
          borderLeft: '8px solid #F2A900',
          backgroundColor: '#444444',
          marginBottom: rem(16),
        },
        icon: {
          background: '#F2A900',
          width: '20px',
          height: '20px',
          marginRight: '8px',
          [`@media (max-width: ${em(getBreakpointValue(theme.breakpoints.sm) - 1)})`]: {
            display: 'none',
          },
        },
        description: {
          color: '#FFFFFF',
          fontSize: rem(16),
        },
        closeButton: {
          color: '#FFFFFF',
          borderRadius: '50%',
          '&:hover': {
            background: '#131313 !important',
          },
          [`@media (max-width: ${em(getBreakpointValue(theme.breakpoints.sm) - 1)})`]: {
            position: 'absolute',
            top: rem(-8),
            right: rem(-8),
            color: '#000000',
            background: '#FFFFFF',
            border: '1px solid #F2F2F2',
            '&:hover': {
              background: '#F2F2F2 !important',
            },
          },
        },
      })}
    >
      <Text>{title}</Text>
      <Text>{desc}</Text>
    </Notification>
  );
};
