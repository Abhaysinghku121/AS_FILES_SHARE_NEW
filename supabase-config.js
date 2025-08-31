// Supabase Configuration
// Replace these with your actual Supabase project URL and API key
const SUPABASE_URL = 'https://wejwzksyriexthwhnjpg.supabase.co'; // e.g., 'https://your-project.supabase.co'
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Indland6a3N5cmlleHRod2huanBnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTY1NTA3OTIsImV4cCI6MjA3MjEyNjc5Mn0.Jtwk-9iiXifnAXDTalCfeba4FZIpxstufR6iqpAKzjU'; // Your public anon key

// Initialize Supabase client
const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// File storage bucket name
const STORAGE_BUCKET = 'file-storage';

// Supabase Storage Functions
class SupabaseFileManager {
    constructor() {
        this.bucket = STORAGE_BUCKET;
    }

    // Upload file to Supabase Storage
    async uploadFile(file, fileName, isPublic = false) {
        try {
            const fileExt = fileName.split('.').pop();
            const fileNameWithTime = `${Date.now()}_${fileName}`;
            
            const { data, error } = await supabase.storage
                .from(this.bucket)
                .upload(fileNameWithTime, file, {
                    cacheControl: '3600',
                    upsert: false
                });

            if (error) {
                throw error;
            }

            // Get public URL if needed
            if (isPublic) {
                const { data: urlData } = supabase.storage
                    .from(this.bucket)
                    .getPublicUrl(fileNameWithTime);
                
                return {
                    path: data.path,
                    publicUrl: urlData.publicUrl,
                    fileName: fileNameWithTime
                };
            }

            return {
                path: data.path,
                fileName: fileNameWithTime
            };
        } catch (error) {
            console.error('Upload error:', error);
            throw error;
        }
    }

    // Get signed URL for private file download
    async getDownloadUrl(filePath, expiresIn = 3600) {
        try {
            const { data, error } = await supabase.storage
                .from(this.bucket)
                .createSignedUrl(filePath, expiresIn);

            if (error) {
                throw error;
            }

            return data.signedUrl;
        } catch (error) {
            console.error('Download URL error:', error);
            throw error;
        }
    }

    // Delete file from storage
    async deleteFile(filePath) {
        try {
            const { data, error } = await supabase.storage
                .from(this.bucket)
                .remove([filePath]);

            if (error) {
                throw error;
            }

            return data;
        } catch (error) {
            console.error('Delete error:', error);
            throw error;
        }
    }

    // List all files in storage
    async listFiles() {
        try {
            const { data, error } = await supabase.storage
                .from(this.bucket)
                .list('', {
                    limit: 100,
                    offset: 0,
                    sortBy: { column: 'created_at', order: 'desc' }
                });

            if (error) {
                throw error;
            }

            return data;
        } catch (error) {
            console.error('List files error:', error);
            throw error;
        }
    }
}

// Database Functions
class SupabaseDatabase {
    // Save file metadata to database
    async saveFileMetadata(fileData) {
        try {
            const { data, error } = await supabase
                .from('files')
                .insert([{
                    file_name: fileData.fileName,
                    original_name: fileData.originalName,
                    file_size: fileData.size,
                    file_path: fileData.path,
                    password: fileData.password,
                    description: fileData.description,
                    price: fileData.price,
                    download_count: 0,
                    is_active: true,
                    created_at: new Date().toISOString()
                }])
                .select();

            if (error) {
                throw error;
            }

            return data[0];
        } catch (error) {
            console.error('Database save error:', error);
            throw error;
        }
    }

    // Get file metadata by ID
    async getFileMetadata(fileId) {
        try {
            const { data, error } = await supabase
                .from('files')
                .select('*')
                .eq('id', fileId)
                .single();

            if (error) {
                throw error;
            }

            return data;
        } catch (error) {
            console.error('Database get error:', error);
            throw error;
        }
    }

    // Update download count
    async incrementDownloadCount(fileId) {
        try {
            const { data, error } = await supabase
                .from('files')
                .update({ download_count: supabase.sql`download_count + 1` })
                .eq('id', fileId)
                .select();

            if (error) {
                throw error;
            }

            return data[0];
        } catch (error) {
            console.error('Download count update error:', error);
            throw error;
        }
    }

    // Get all active files
    async getAllFiles() {
        try {
            const { data, error } = await supabase
                .from('files')
                .select('*')
                .eq('is_active', true)
                .order('created_at', { ascending: false });

            if (error) {
                throw error;
            }

            return data;
        } catch (error) {
            console.error('Get all files error:', error);
            throw error;
        }
    }

    // Real-time subscription for download count updates
    subscribeToDownloadUpdates(callback) {
        return supabase
            .channel('download-updates')
            .on('postgres_changes', {
                event: 'UPDATE',
                schema: 'public',
                table: 'files'
            }, callback)
            .subscribe();
    }
}

// Initialize managers
const fileManager = new SupabaseFileManager();
const dbManager = new SupabaseDatabase();

// Export for use in other files
window.fileManager = fileManager;
window.dbManager = dbManager;
window.supabaseClient = supabase;
