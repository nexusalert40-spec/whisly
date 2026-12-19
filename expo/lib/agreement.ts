import AsyncStorage from "@react-native-async-storage/async-storage";

import { supabase } from "@/integrations/supabase/client";

import { type Agreement, LEGAL_VERSION, parseAgreement } from "./launch";

const KEY = "whisly.agreement";

export async function readAgreement(): Promise<Agreement | null> {
  try {
    return parseAgreement(await AsyncStorage.getItem(KEY));
  } catch {
    return null;
  }
}

export async function saveAgreement(): Promise<Agreement> {
  const agreement = { version: LEGAL_VERSION, at: new Date().toISOString() };
  await AsyncStorage.setItem(KEY, JSON.stringify(agreement));
  return agreement;
}

/** What a new account carries about the agreement, as the website's registration does. */
export async function agreementForSignUp(): Promise<{ legal_version: string; legal_accepted_at: string }> {
  const agreement = (await readAgreement()) ?? (await saveAgreement());
  return { legal_version: agreement.version, legal_accepted_at: agreement.at };
}

/** Writes the agreement onto an account that does not carry this version yet (a Google sign-in, an older account). */
export async function recordAgreement(): Promise<void> {
  const agreement = await readAgreement();
  if (!agreement) return;
  const { data } = await supabase.auth.getSession();
  const user = data.session?.user;
  if (!user || user.user_metadata["legal_version"] === agreement.version) return;
  await supabase.auth.updateUser({ data: { legal_version: agreement.version, legal_accepted_at: agreement.at } });
}
