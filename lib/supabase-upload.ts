import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';

export const uploadFileToSupabase = async (
  file: File,
  path: string
): Promise<{ url: string; path: string; error: Error | null }> => {
  const supabase = createClientComponentClient();
  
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

export const deleteFileFromSupabase = async (path: string): Promise<{ error: Error | null }> => {
  const supabase = createClientComponentClient();
  
  try {
    const { error } = await supabase.storage
      .from('submissions')
      .remove([path]);

    return { error };
  } catch (error) {
    console.error('Error deleting file:', error);
    return { error: error as Error };
  }
};
