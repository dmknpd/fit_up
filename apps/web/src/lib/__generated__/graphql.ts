export type Maybe<T> = T | null;
export type InputMaybe<T> = Maybe<T>;
/** All built-in and custom scalars, mapped to their actual values */
export type Scalars = {
  ID: { input: string; output: string };
  String: { input: string; output: string };
  Boolean: { input: boolean; output: boolean };
  Int: { input: number; output: number };
  Float: { input: number; output: number };
  /** A date-time string at UTC, such as 2019-12-03T09:54:33Z, compliant with the date-time format. */
  DateTime: { input: unknown; output: unknown };
};

export type CreateProfileInput = {
  avatarUrl?: InputMaybe<Scalars['String']['input']>;
  birthday: Scalars['DateTime']['input'];
  heightCm: Scalars['Float']['input'];
  username: Scalars['String']['input'];
};

export type Mutation = {
  __typename?: 'Mutation';
  createProfile: Profile;
};

export type MutationCreateProfileArgs = {
  input: CreateProfileInput;
};

export type Profile = {
  __typename?: 'Profile';
  avatarUrl?: Maybe<Scalars['String']['output']>;
  birthday: Scalars['DateTime']['output'];
  createdAt: Scalars['DateTime']['output'];
  heightCm: Scalars['Float']['output'];
  id: Scalars['String']['output'];
  updatedAt: Scalars['DateTime']['output'];
  username: Scalars['String']['output'];
};

export type Query = {
  __typename?: 'Query';
  me: Profile;
};
