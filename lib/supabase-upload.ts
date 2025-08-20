import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

const supabase = createClient(supabaseUrl, supabaseAnonKey);

export const uploadFileToSupabase = async (
  file: File,
  path: string
): Promise<{ url: string; path: string; error: Error | null }> => {
  try {
    const fileExt = file.name.split('.').pop();
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 9)}.${fileExt}`;
    const fullPath = `${path}/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from('submissions')
      .upload(fullPath, file);

    if (uploadError) {
      throw uploadError;
    }

    const { data: { publicUrl } } = supabase.storage
      .from('submissions')
      .getPublicUrl(fullPath);

    return {
      url: publicUrl,
      path: fullPath,
      error: null
    };
  } catch (error) {
    console.error('Error uploading file:', error);
    return {
      url: '',
      path: '',
      error: error as Error
    };
  }
};

export const deleteFileFromSupabase = async (filePath: string): Promise<{ error: Error | null }> => {
  try {
    const { error } = await supabase.storage
      .from('submissions')
      .remove([filePath]);

    return { error };
  } catch (error) {
    console.error('Error deleting file:', error);
    return { error: error as Error };
  }
};
