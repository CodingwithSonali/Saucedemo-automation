import * as fs from 'fs';
import * as path from 'path';

/** Loads a JSON file from /test-data and returns it typed. */
export function loadData<T>(fileName: string): T {
  const filePath = path.resolve(__dirname, '..', 'test-data', fileName);
  return JSON.parse(fs.readFileSync(filePath, 'utf-8')) as T;
}

export interface Credentials {
  username: string;
  password: string;
}

export interface Users {
  standard: Credentials;
  problem: Credentials;
  performanceGlitch: Credentials;
  lockedOut: Credentials;
  invalid: Credentials;
}

export interface LoginCase {
  name: string;
  username: string;
  password: string;
  error: string;
}

export interface Product {
  name: string;
  price: number;
}

export interface CheckoutInfo {
  label?: string;
  firstName: string;
  lastName: string;
  postalCode: string;
  error?: string;
}

export interface CheckoutData {
  valid: CheckoutInfo;
  validVariants: CheckoutInfo[];
  invalid: CheckoutInfo[];
}

export type LoginErrors = Record<'lockedOut' | 'invalidCredentials' | 'usernameRequired' | 'passwordRequired', string>;

export const users = loadData<Users>('users.json');
export const products = loadData<Product[]>('products.json');
export const checkoutData = loadData<CheckoutData>('checkout.json');
export const loginErrors = loadData<LoginErrors>('loginErrors.json');
export const loginNegativeCases = loadData<LoginCase[]>('loginNegative.json');
