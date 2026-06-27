import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL || 'https://tvkqoeyhsynvehrpvtmx.supabase.co';
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InR2a3FvZXloc3ludmVocnB2dG14Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzg4Mzg2MzEsImV4cCI6MjA5NDQxNDYzMX0.mwAr-XUkAvmTumeu5JLAVwR0V4AsrSDpAIxsoYWdOtk';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  autenticação: {
    Armazenamento: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectarSessãoNaURL: falso,
  },
});