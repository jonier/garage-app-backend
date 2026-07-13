export type AddressData = {
  formattedAddress: string;
  streetNumber: string;
  route: string;
  city: string;
  province: string;
  country: string;
  postalCode: string;
  lat: number;
  lng: number;
};

export type BusinessAvailability = {
  day: "monday" | "tuesday" | "wednesday" | "thursday" | "friday" | "saturday" | "sunday";
  opensAt: string;
  closesAt: string;
  isClosed: boolean;
};

export type RegisterBusinessOwnerDTO = {
  address: AddressData;
  availability?: BusinessAvailability[];
  businessName: string;
  ownerName: string;
  phone: string;
  businessEmail: string;

  firstName: string;
  lastName: string;
  email: string;
  password: string;
};
