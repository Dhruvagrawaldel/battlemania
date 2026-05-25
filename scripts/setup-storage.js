require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function setupBucket() {
  const BUCKET_NAME = 'tournament-images';
  
  // 1. Get existing buckets
  const { data: buckets, error: listError } = await supabase.storage.listBuckets();
  if (listError) {
    console.error('Error listing buckets:', listError);
    return;
  }
  
  const exists = buckets.some(b => b.name === BUCKET_NAME);
  
  if (!exists) {
    console.log(`Creating bucket '${BUCKET_NAME}'...`);
    const { data, error } = await supabase.storage.createBucket(BUCKET_NAME, {
      public: true,
      allowedMimeTypes: ['image/png', 'image/jpeg', 'image/gif', 'image/webp'],
      fileSizeLimit: 5242880 // 5MB
    });
    
    if (error) {
      console.error('Error creating bucket:', error);
      return;
    }
    console.log('Bucket created successfully!');
  } else {
    console.log(`Bucket '${BUCKET_NAME}' already exists. Making sure it's public...`);
    const { data, error } = await supabase.storage.updateBucket(BUCKET_NAME, {
      public: true,
      allowedMimeTypes: ['image/png', 'image/jpeg', 'image/gif', 'image/webp'],
      fileSizeLimit: 5242880 // 5MB
    });
    if (error) {
       console.error('Error updating bucket:', error);
    } else {
       console.log('Bucket updated to public successfully!');
    }
  }
}

setupBucket();
