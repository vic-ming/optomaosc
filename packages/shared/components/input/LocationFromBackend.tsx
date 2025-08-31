import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { IconChevronDown } from '@tabler/icons-react';
import OAMSelect, { OAMSelectProps } from '../base/Select';
import { locationFilter } from '../../utils/filter.model';
import { useLazyGetT2RegionQuery, useLazyGetLocationsQuery } from '../../store/services';
import { selectUserRole } from '../../store/slices';
import { useSelector } from '../../store';

interface LocationInputProps extends Omit<OAMSelectProps, 'data'> {
  hasLabel?: boolean;
  data?: { label: string; value: string }[];
  regionCode?: string;
}

export const LocationInput = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement> & LocationInputProps
>(({
  hasLabel,
  label,
  regionCode,
  placeholder,
  data,
  rightSection,
  dropdownPosition,
  ...props },
  ref) => {
  const { t, i18n } = useTranslation();
  const userRole = useSelector(selectUserRole);

  const [countryOptions, setCountryOptions] = useState<{ label: any; value: string }[]>([]);
  const [getT2RegionQuery] = useLazyGetT2RegionQuery();
  const [getLocationsQuery] = useLazyGetLocationsQuery();

  const _getT2RegionQuery = async () => {
    let region = null;
    if (userRole.includes('T2')) {
      region = await getT2RegionQuery().unwrap();
    }
    console.log("getT2RegionQuery",region);
    const locations = await getLocationsQuery({
      userRole,
      region: userRole.includes('T2') ? region?.data?.regionCode : regionCode,
    }).unwrap();

    const transformedData = locations?.data.map((item: { name: any; code: any; }) => ({
      label: item.name,
      value: item.code,
    }));
    setCountryOptions(transformedData);
  };
  useEffect(() => {
    _getT2RegionQuery();
  }, []);
  return (
    <OAMSelect
      required
      {...props}
      searchable
      label={hasLabel ? label || t('Location') : undefined}
      data={countryOptions}
      filter={locationFilter}
      placeholder={placeholder}
      rightSection={rightSection || <IconChevronDown size="1rem" />}
      dropdownPosition={dropdownPosition || 'bottom'}
    />
  );
});

export default LocationInput;
