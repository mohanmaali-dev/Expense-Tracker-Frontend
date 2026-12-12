export type User = {
  id: string;
  email: string;
  full_name: string;
  is_active: boolean;
  is_email_verified: boolean;
  created_at: string;
};

export type TokenPair = {
  access_token: string;
  refresh_token: string;
  token_type: string;
};

export type GroupRole = "owner" | "admin" | "member";

export type Group = {
  id: string;
  name: string;
  description: string | null;
  currency: string;
  created_by: string;
  created_at: string;
  current_user_role: GroupRole;
  member_count: number;
};

export type Member = {
  user_id: string;
  email: string;
  full_name: string;
  role: GroupRole;
  joined_at: string;
};

export type Category = {
  id: string;
  group_id: string;
  name: string;
  color: string;
  icon: string | null;
  is_active: boolean;
  created_at: string;
};

export type SplitType = "equal" | "exact" | "percentage";

export type ExpenseSplit = { user_id: string; amount: string };

export type Expense = {
  id: string;
  group_id: string;
  category_id: string;
  title: string;
  description: string | null;
  amount: string;
  expense_date: string;
  paid_by: string;
  created_by: string;
  split_type: SplitType;
  splits: ExpenseSplit[];
  created_at: string;
  updated_at: string;
};

export type UserBalance = { user_id: string; full_name: string; balance: string };
export type Debt = {
  from_user_id: string;
  from_user_name: string;
  to_user_id: string;
  to_user_name: string;
  amount: string;
};
export type GroupBalances = {
  currency: string;
  balances: UserBalance[];
  simplified_debts: Debt[];
};

export type Settlement = {
  id: string;
  group_id: string;
  paid_by: string;
  paid_to: string;
  amount: string;
  settlement_date: string;
  note: string | null;
  created_by: string;
  created_at: string;
};

export type PersonalCategory = {
  id: string;
  name: string;
  color: string;
  icon: string | null;
  is_active: boolean;
  created_at: string;
};

export type PersonalExpense = {
  id: string;
  category_id: string;
  title: string;
  description: string | null;
  amount: string;
  expense_date: string;
  created_at: string;
  updated_at: string;
};

export type CategorySpending = {
  category_id: string;
  category_name: string;
  color: string;
  amount: string;
  expense_count: number;
};

export type PersonalExpenseSummary = {
  start_date: string;
  end_date: string;
  total_amount: string;
  expense_count: number;
  by_category: CategorySpending[];
};
