export const useUploadImages = () => {
  const { $supabase } = useNuxtApp();
  const config = useRuntimeConfig();

  const uploadImages = async (files: File[]) => {
    const urls: string[] = [];
    const bucket = config.public.supabaseStorageBucket || "products";

    for (const file of files) {
      const fileName = `${crypto.randomUUID()}-${file.name}`;

      const { error } = await $supabase.storage
        .from(bucket)
        .upload(fileName, file, {
          contentType: file.type || undefined,
          upsert: false,
        });

      if (error) {
        throw new Error(
          `Image upload failed for "${file.name}": ${error.message}`,
        );
      }

      const { data } = $supabase.storage
        .from(bucket)
        .getPublicUrl(fileName);

      urls.push(data.publicUrl);
    }

    return urls;
  };

  return { uploadImages };
};
