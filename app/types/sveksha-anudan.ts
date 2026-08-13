

// app/types/sveksha-anudan.ts

export interface SvekshaAnudanBeneficiary {
  //block_id: string;
  id: string;
  client_code: string;
  voter_id: string;
  anudan_id: string;
  description: string | null;
  category: string;
  funds: number;
  assembly_id: string | null;
  ac_no: string | null;
  ac_name: string | null;
  booth_id: string | null;
  booth_no: string | null;
  booth_name_other: string | null;
  booth_name_english: string | null;
  panchayat_ward_id: string | null;
  pc_district_id: string | null;
  section_no: string | null;
  section_name_other: string | null;
  section_name_english: string | null;
  sno: string | null;
  name_other: string | null;
  name_english: string | null;
  relation_type: string | null;
  relation_name_other: string | null;
  relation_name_english: string | null;
  gender: string | null;
  house_no_other: string | null;
  house_no_english: string | null;
  age: number | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  // Extra fields from API
  assembly_name?: string | null;
  booth_name?: string | null;
  panchayat_name?: string | null;
  district_name?: string | null;
  voter_name?: string | null;
}

export interface SvekshaAnudanKPI {
  total_distributed_amount: number;
  total_beneficiaries: number;
  total_categories: number;
  average_distribution_amount: number;
  today_distribution: number;
  this_month_distribution: number;
  this_year_distribution: number;
  category_counts: Record<string, number>;
}

export interface SvekshaAnudanPieData {
  category: string;
  beneficiaries: number;
  amount: number;
  percentage: number;
  color: string;
}

export interface SvekshaAnudanBarData {
  category: string;
  amount: number;
}

export interface SvekshaAnudanLineData {
  month: string;
  beneficiaries: number;
  amount: number;
}

export interface SvekshaAnudanGrowthData {
  month: string;
  beneficiaries: number;
}

export interface SvekshaAnudanYearlyData {
  financial_year: string;
  beneficiaries: number;
  amount: number;
}

export interface SvekshaAnudanDashboardResponse {
  kpis: SvekshaAnudanKPI;
  pie_chart: SvekshaAnudanPieData[];
  bar_chart: SvekshaAnudanBarData[];
  category_beneficiaries: { category: string; beneficiaries: number }[];
  line_chart: SvekshaAnudanLineData[];
  beneficiary_growth: SvekshaAnudanGrowthData[];
  yearly_summary: SvekshaAnudanYearlyData[];
  recent_beneficiaries: SvekshaAnudanBeneficiary[];
}

export interface SvekshaAnudanBeneficiariesResponse {
  success: boolean;
  data: SvekshaAnudanBeneficiary[];
  total: number;
  page: number;
  limit: number;
  pages: number;
}

export interface SvekshaAnudanImportResponse {
  total_rows: number;
  success_rows: number;
  failed_rows: number;
  new_voters_created: number;
  duplicate_voters: number;
  duplicate_beneficiaries: number;
  beneficiaries_created: number;
  validation_errors: any[];
}

export interface SvekshaAnudanFilterParams {
  scope?: string;
  skip?: number;
  limit?: number;
  client_code?: string;
  category?: string;
  pc_district_id?: string;
  assembly_id?: string;
  //block_id?: string;
  panchayat_ward_id?: string;
  booth_id?: string;
  voter_id?: string;
  search?: string;
  from_date?: string;
  to_date?: string;
  min_funds?: number;
  max_funds?: number;
  financial_year?: string;
  sort_by?: string;
  order?: "asc" | "desc";
}

export interface SvekshaAnudanDashboardParams {
  scope?: string;
  category?: string;
  pc_district_id?: string;
  assembly_id?: string;
  //block_id?: string;
  panchayat_ward_id?: string;
  booth_id?: string;
  search?: string;
  from_date?: string;
  to_date?: string;
  financial_year?: string;
  months?: number;
  years?: number;
  recent_limit?: number;
}

export interface CreateSvekshaAnudanBeneficiaryData {
 // block_id: string;
  client_code: string;
  voter_id?: string;
  anudan_id: string;
  description?: string;
  category: string;
  funds?: number;
  assembly_id?: string;
  ac_no?: string;
  ac_name?: string;
  booth_id?: string;
  booth_no?: string;
  booth_name_other?: string;
  booth_name_english?: string;
  panchayat_ward_id?: string;
  pc_district_id?: string;
  section_no?: string;
  section_name_other?: string;
  section_name_english?: string;
  sno?: string;
  name_other?: string;
  name_english?: string;
  relation_type?: string;
  relation_name_other?: string;
  relation_name_english?: string;
  gender?: string;
  house_no_other?: string;
  house_no_english?: string;
  age?: number;
}

export interface UpdateSvekshaAnudanBeneficiaryData {
  client_code?: string;
  voter_id?: string;
  description?: string;
  category?: string;
  funds?: number;
  assembly_id?: string;
  ac_no?: string;
  ac_name?: string;
  booth_id?: string;
  booth_no?: string;
  booth_name_other?: string;
  booth_name_english?: string;
  panchayat_ward_id?: string;
  pc_district_id?: string;
  section_no?: string;
  section_name_other?: string;
  section_name_english?: string;
  sno?: string;
  name_other?: string;
  name_english?: string;
  relation_type?: string;
  relation_name_other?: string;
  relation_name_english?: string;
  gender?: string;
  house_no_other?: string;
  house_no_english?: string;
  age?: number;
}