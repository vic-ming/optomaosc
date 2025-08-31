import { PayloadAction, createSlice } from '@reduxjs/toolkit';
import { userApi } from '../../services';

const initialState = {
  childEmail: '',
  guardianEmail: '',
  approved: true,
  closed: false,
};

export const guardian = createSlice({
  name: 'guardian',
  initialState,
  reducers: {
    closeGuardian: (state, action: PayloadAction<void>) => {
      state.closed = true;
    },
  },
  // extraReducers: (builder) => {
  //   builder

  // },
});

export const { closeGuardian } = guardian.actions;
export default guardian.reducer;
