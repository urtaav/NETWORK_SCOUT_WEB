export interface IpLocation {
  country: string;
  country_code: string;
  city: string;
  state: string;
  zipcode: string;
  latitude: number;
  longitude: number;
  timezone: string;
  localtime: string;
}

export interface IpRisk {
  is_mobile: boolean;
  is_vpn: boolean;
  is_tor: boolean;
  is_proxy: boolean;
  is_datacenter: boolean;
  risk_score: number;
}

export interface IpIntel {
  ip: string;
  isp: {
    asn: string;
    org: string;
    isp: string;
  };
  location: IpLocation;
  risk: IpRisk;
}