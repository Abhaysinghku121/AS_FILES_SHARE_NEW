// Enhanced file sharing with Supabase integration
// Include supabase-config.js before this file

// File IDs for your two main files (you'll get these after uploading to Supabase)
let FILE_1_ID = 'YOUR_FILE_1_ID'; // Replace with actual file ID from Supabase
let FILE_2_ID = 'YOUR_FILE_2_ID'; // Replace with actual file ID from Supabase

// Initialize when page loads
document.addEventListener('DOMContentLoaded', async function() {
    createParticles();
    createBinary();
    await loadFileData();
    setupRealTimeUpdates();
});

// Load file data from Supabase
async function loadFileData() {
    try {
        // Load download counts from Supabase database
        const files = await dbManager.getAllFiles();
        
        // Update download counts from database
        if (files.length > 0) {
            const file1 = files.find(f => f.id === FILE_1_ID);
            const file2 = files.find(f => f.id === FILE_2_ID);
            
            if (file1) {
                document.getElementById('downloadCount1').textContent = file1.download_count.toLocaleString();
            }
            if (file2) {
                document.getElementById('downloadCount2').textContent = file2.download_count.toLocaleString();
            }
        }
    } catch (error) {
        console.error('Error loading file data:', error);
        // Fallback to localStorage if Supabase fails
        loadLocalDownloadCounts();
    }
}

// Setup real-time updates for download counts
function setupRealTimeUpdates() {
    // Subscribe to download count updates
    dbManager.subscribeToDownloadUpdates((payload) => {
        const updatedFile = payload.new;
        
        // Update UI with new download count
        if (updatedFile.id === FILE_1_ID) {
            document.getElementById('downloadCount1').textContent = updatedFile.download_count.toLocaleString();
        } else if (updatedFile.id === FILE_2_ID) {
            document.getElementById('downloadCount2').textContent = updatedFile.download_count.toLocaleString();
        }
    });
}

// Fallback to local storage
function loadLocalDownloadCounts() {
    let downloadCount1 = localStorage.getItem('downloadCount1') ? parseInt(localStorage.getItem('downloadCount1')) : 1247;
    let downloadCount2 = localStorage.getItem('downloadCount2') ? parseInt(localStorage.getItem('downloadCount2')) : 892;
    
    document.getElementById('downloadCount1').textContent = downloadCount1.toLocaleString();
    document.getElementById('downloadCount2').textContent = downloadCount2.toLocaleString();
}

// Enhanced download handling with Supabase
async function handleDownload1() {
    const password = document.getElementById('downloadPassword1').value;
    
    try {
        // Get file metadata from Supabase
        const fileData = await dbManager.getFileMetadata(FILE_1_ID);
        
        if (password === fileData.password) {
            // Increment download count in database
            await dbManager.incrementDownloadCount(FILE_1_ID);
            
            // Log the download
            await logDownload(FILE_1_ID);
            
            // Get secure download URL
            const downloadUrl = await fileManager.getDownloadUrl(fileData.file_path, 3600);
            
            // Start download
            const a = document.createElement('a');
            a.href = downloadUrl;
            a.download = fileData.original_name;
            a.style.display = 'none';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);

            hideDownloadModal1();
            showNotification(`${fileData.original_name} downloading...`, 'success');
            
        } else {
            // Check if it's an old password (you can store old passwords in database too)
            showNotification('Incorrect password. Please try again.', 'error');
        }
    } catch (error) {
        console.error('Download error:', error);
        showNotification('Download failed. Please try again later.', 'error');
    }
    
    document.getElementById('downloadPassword1').value = '';
}

async function handleDownload2() {
    const password = document.getElementById('downloadPassword2').value;
    
    try {
        // Get file metadata from Supabase
        const fileData = await dbManager.getFileMetadata(FILE_2_ID);
        
        if (password === fileData.password) {
            // Increment download count in database
            await dbManager.incrementDownloadCount(FILE_2_ID);
            
            // Log the download
            await logDownload(FILE_2_ID);
            
            // Get secure download URL
            const downloadUrl = await fileManager.getDownloadUrl(fileData.file_path, 3600);
            
            // Start download
            const a = document.createElement('a');
            a.href = downloadUrl;
            a.download = fileData.original_name;
            a.style.display = 'none';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);

            hideDownloadModal2();
            showNotification(`${fileData.original_name} downloading...`, 'success');
            
        } else {
            showNotification('Incorrect password. Please try again.', 'error');
        }
    } catch (error) {
        console.error('Download error:', error);
        showNotification('Download failed. Please try again later.', 'error');
    }
    
    document.getElementById('downloadPassword2').value = '';
}

// Log download for analytics
async function logDownload(fileId) {
    try {
        await supabaseClient
            .from('download_logs')
            .insert([{
                file_id: fileId,
                ip_address: await getUserIP(),
                user_agent: navigator.userAgent
            }]);
    } catch (error) {
        console.error('Error logging download:', error);
        // Don't show error to user as this is just for analytics
    }
}

// Get user IP for logging (optional)
async function getUserIP() {
    try {
        const response = await fetch('https://api.ipify.org?format=json');
        const data = await response.json();
        return data.ip;
    } catch (error) {
        return null;
    }
}

// 3D Particles
function createParticles() {
    const particles = document.getElementById('particles');
    for (let i = 0; i < 50; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        particle.style.left = Math.random() * 100 + '%';
        particle.style.top = Math.random() * 100 + '%';
        particle.style.width = Math.random() * 5 + 'px';
        particle.style.height = particle.style.width;
        particle.style.backgroundColor = Math.random() > 0.5 ? '#00ffff' : '#9d4edd';
        particle.style.opacity = Math.random() * 0.5 + 0.3;
        particles.appendChild(particle);
    }
}

// Binary Numbers
function createBinary() {
    const binary = document.getElementById('binary');
    for (let i = 0; i < 50; i++) {
        const digit = document.createElement('div');
        digit.className = 'digit';
        digit.textContent = Math.random() > 0.5 ? '1' : '0';
        digit.style.left = Math.random() * 100 + '%';
        digit.style.top = -10 + 'px';
        digit.style.animationDelay = Math.random() * 5 + 's';
        binary.appendChild(digit);
    }
}

// Image Modal Functions
function openModal(src, caption) {
    const modal = document.getElementById('imageModal');
    const modalImg = document.getElementById('modalImage');
    const modalCaption = document.getElementById('modalCaption');
    
    modal.style.display = 'flex';
    modalImg.src = src;
    modalCaption.textContent = caption;
    
    // Add animation
    setTimeout(() => {
        modalImg.style.opacity = '1';
    }, 100);
}

function closeModal() {
    const modal = document.getElementById('imageModal');
    const modalImg = document.getElementById('modalImage');
    
    modalImg.style.opacity = '0';
    setTimeout(() => {
        modal.style.display = 'none';
    }, 300);
}

// Close modal when clicking outside the image
window.onclick = function(event) {
    const modal = document.getElementById('imageModal');
    if (event.target === modal) {
        closeModal();
    }
}

// Close modal with Escape key
document.addEventListener('keydown', function(event) {
    if (event.key === 'Escape') {
        closeModal();
    }
});

// First Download Modal
function showDownloadModal1() {
    document.getElementById('downloadModal1').classList.remove('hidden');
    document.getElementById('downloadPassword1').value = '';
    document.getElementById('passwordExpiredMessage1').classList.add('hidden');
}

function hideDownloadModal1() {
    document.getElementById('downloadModal1').classList.add('hidden');
}

// Second Download Modal
function showDownloadModal2() {
    document.getElementById('downloadModal2').classList.remove('hidden');
    document.getElementById('downloadPassword2').value = '';
    document.getElementById('passwordExpiredMessage2').classList.add('hidden');
}

function hideDownloadModal2() {
    document.getElementById('downloadModal2').classList.add('hidden');
}

// Notification
function showNotification(message, type) {
    const notification = document.getElementById('notification');
    notification.textContent = message;
    notification.className = `fixed bottom-4 right-4 px-6 py-3 rounded-lg shadow-lg transition-all duration-300 z-50 ${type === 'success' ? 'bg-green-600' : 'bg-red-600'} hidden`;
    notification.classList.remove('hidden');
    setTimeout(() => {
        notification.classList.add('hidden');
    }, 3000);
}
