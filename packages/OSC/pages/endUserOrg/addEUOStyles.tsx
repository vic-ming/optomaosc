import {
  createStyles,
  Textarea,
  Text,
  rem,
  Container,
  useMantineTheme,
  em,
  getBreakpointValue,
  Loader,
  Card,
  Divider,
  Stepper,
  StepperProps,
  Flex,
  FileInput,
  LoadingOverlay,
} from '@mantine/core';

const useStyles = createStyles((theme) => ({
  container: {
    margin: '0 40px',
    width: 'calc(100% - 80px)',
    borderRadius: rem(6),
    border: '1px solid #CCCCCC',
    [theme.fn.smallerThan('1024')]: {
      flexDirection: 'column',
      justifyContent: 'start',
      display: 'flex',
      width: '100%',
      margin: '0 auto',
    },
    [theme.fn.smallerThan('768')]: {
      border: 'none',
    },
  },
  containerBox: {
    margin: '0 auto',
    width: '100%',
    '.mantine-Stepper-steps': {
      width: '400px',
      margin: '20px auto',
      flexDirection: 'row',
      alignItems: 'center',
    },
    '.mantine-Stepper-separator': {
      height: rem(1),
      minHeight: rem(1),
      marginTop: rem(0),
      marginBottom: rem(0),
    },
    '.mantine-Stepper-step': {
      flexDirection: 'column',
      gap: rem(6),
    },
    '.mantine-Stepper-stepBody': {
      marginLeft: 0,
      fontSize: rem(14),
    },

  },
  containerData: {
    margin: '0 auto',
    padding: rem(30),
    [theme.fn.smallerThan('1024')]: {
      width: 'inherit',
      margin: 0,
      borderRight: 0,
    },
    [theme.fn.smallerThan('768')]: {
      position: 'static',
      width: 'inherit',
      left: 0,
      padding: rem(0),
    },
  },
  containerDataRight: {
    alignItems: 'flex-start',
    width: '35%',
    justifyContent: 'left',
    display: 'table-cell',
    backgroundColor: 'var(--gray-f-2-f-2-f-2, #F2F2F2)',
    padding: rem(30),
    height: '-moz-available -webkit-fill-available',
    borderRadius: `0 ${rem(6)} ${rem(6)} 0`,
    [theme.fn.smallerThan('1024')]: {
      width: 'inherit',
      display: 'grid',
      gridTemplateColumns: 'repeat(2, 1fr)',
      gridColumnGap: rem(30),
      borderRadius: `0 0 ${rem(6)} ${rem(6)}`,
    },
    [theme.fn.smallerThan('768')]: {
      display: 'flex',
      flexDirection: 'column',
      marginTop: 0,
      width: 'inherit',
    },
  },
  title: {
    marginBottom: rem(20),
    color: 'var(--b-2-b-primary-primary-415284, #415284)',
    fontFeatureSettings: 'clig off, liga off',
    fontSize: rem(18),
    fontWeight: 500,
    [theme.fn.smallerThan('1024')]: {
      marginLeft: 0,
    },
  },

  gridContainer: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gridColumnGap: rem(20),
    marginBottom: rem(4),
    [theme.fn.smallerThan('768')]: {
      display: 'flex',
      flexDirection: 'column',
      width: 'inherit',
    },
  },

  btnBottom: {
    display: 'flex',
    justifyContent: 'flex-end',
    margin: `${rem(20)} 0`,
  },

  tableContainer: {
    height: rem(68),
  },

  roleRWD: {
    [theme.fn.smallerThan('768')]: {
      width: 'inherit',
    },
  },

  textArea: {
    '.mantine-Input-input': {
      height: '72px',
      ':focus': {
        borderColor: 'var(--b-2-b-primary-variant-93-a-9-c-9, #93A9C9)',
      },
    },
    label: {
      marginBottom: rem(8),
      color: '#415284',
    },
  },

  containerStep2: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'flex-start',
    gap: rem(20),
    margin: '0 40px',
    width: 'calc(100% - 80px)',
    [theme.fn.smallerThan('1025')]: {
      margin: '0',
      width: '100%',
    },
    [theme.fn.smallerThan('768')]: {
      flexDirection: 'column',
    },
  },
  containerStep2Data: {
    borderRadius: rem(6),
    border: '1px solid #CCCCCC',
    flex: 1,
    padding: rem(20),
  },
  containerStep2Right: {
    padding: rem(20),
    borderRadius: rem(6),
    border: '1px solid #CCCCCC',
    width: '323px',
    minWidth: '256px',
    [theme.fn.smallerThan('1025')]: {
      width: '230px',
    },
    [theme.fn.smallerThan('768')]: {
      width: '100%',
    },
  },
  containerStep2Top: {
    marginBottom: rem(20),
  },
  containerStep2Title: {
    fontSize: rem(18),
    fontWeight: 500,
    color: '#444',
  },
  serviceGroup: {
    width: '100%',
    display: 'flex',
    flexDirection: 'column',
    gap: rem(16),
    '.mantine-Input-wrapper': {
      marginBottom: rem(0),
    },
  },
  serviceCheckbox: {
    padding: rem(9.5),
    backgroundColor: 'var(--b-2-b-primary-variant-f-f-f-f, #F2F2F2)',
    width: '100%',
    textAlign: 'left',
    borderRadius: rem(6),
    '.mantine-Checkbox-root': {
      justifyContent: 'flex-start !important',
    },
  },
  subItem: {
    border: '1px solid #CCCCCC',
    borderRadius: rem(6),
    padding: rem(16),
    minWidth: '148px',
    maxWidth: '228px',
    textAlign: 'left',
    backgroundColor: 'white',
    flex: 1,
    cursor: 'pointer',
  },
  stepContainer: {
    position: 'relative',
    marginBottom: rem(4),
  },
  stepNumber: {
    backgroundColor: '#fff',
    color: '#7B7B7B',
    border: '1px solid #7B7B7B',
    width: '28px',
    height: '28px',
    borderRadius: '50%',
    fontSize: '16px',
    fontWeight: 500,
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepNumberActive: {
    backgroundColor: '#465EE3',
    color: '#fff',
    width: '28px',
    height: '28px',
    borderRadius: '50%',
    fontSize: '16px',
    fontWeight: 500,
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    [theme.fn.smallerThan('768')]: {
      width: '26px',
      height: '26px',
    },
  },
  stepLine: {
    width: '222px',
    height: '1px',
    backgroundColor: '#7B7B7B',
    position: 'absolute',
    top: '14px',
    left: '50%',
    transform: 'translate(-50%, -50%)',
  },
}));

export default useStyles;
