import { createClient } from '@supabase/supabase-js';

// Usando as mesmas credenciais que já funcionam no mobile
const supabaseUrl = 'https://tvkqoeyhsynvehrpvtmx.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InR2a3FvZXloc3ludmVocnB2dG14Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzg4Mzg2MzEsImV4cCI6MjA5NDQxNDYzMX0.mwAr-XUkAvmTumeu5JLAVwR0V4AsrSDpAIxsoYWdOtk';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
