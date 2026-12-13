export type InterestOption = {
  id: string;
  label: string;
  detail?: string;
};

export const SAP_INTEREST: InterestOption[] = [
  {
    id: "sap-fico",
    label: "SAP FICO",
    detail: "~15.5 weeks · Functional finance + embedded debugging/BASIS awareness + capstone",
  },
  {
    id: "sap-mm",
    label: "SAP MM",
    detail:
      "~16.5 weeks · Functional + embedded ABAP/BASIS awareness + capstone",
  },
  {
    id: "sap-sd",
    label: "SAP SD",
    detail:
      "~14.5 weeks · Functional + embedded ABAP/BASIS awareness + capstone",
  },
  {
    id: "sap-ewm",
    label: "SAP EWM",
    detail: "~15.5 weeks · Basic + Advanced + embedded debugging + capstone",
  },
  {
    id: "sap-abap",
    label: "SAP ABAP",
    detail: "~15 weeks · Technical / Developer + capstone",
  },
  {
    id: "sap-basis",
    label: "SAP BASIS",
    detail: "~14 weeks · Technical administration + capstone",
  },
];

export const INTEREST_OPTIONS: InterestOption[] = [
  ...SAP_INTEREST,
  { id: "data-engineering", label: "Data Engineering" },
  { id: "power-platform", label: "Power Platform" },
  { id: "devops", label: "DevOps with AI" },
];

export function isInterestId(value: string): boolean {
  return INTEREST_OPTIONS.some((option) => option.id === value);
}
