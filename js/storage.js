// ===================================
// STORAGE MODULE - localStorage Management
// ===================================

const Storage = {
    // Save current progress for a story
    saveProgress(storyId, nodeId) {
        try {
            const key = `neuralPathways_${storyId}`;
            const data = {
                nodeId: nodeId,
                timestamp: new Date().toISOString()
            };
            localStorage.setItem(key, JSON.stringify(data));
            return true;
        } catch (error) {
            console.error('Error saving progress:', error);
            return false;
        }
    },

    // Load saved progress for a story
    loadProgress(storyId) {
        try {
            const key = `neuralPathways_${storyId}`;
            const data = localStorage.getItem(key);
            if (data) {
                const parsed = JSON.parse(data);
                return parsed.nodeId;
            }
            return null;
        } catch (error) {
            console.error('Error loading progress:', error);
            return null;
        }
    },

    // Clear progress for a specific story
    clearProgress(storyId) {
        try {
            const key = `neuralPathways_${storyId}`;
            localStorage.removeItem(key);
            return true;
        } catch (error) {
            console.error('Error clearing progress:', error);
            return false;
        }
    },

    // Get all saved progress (for displaying which stories have saves)
    getAllProgress() {
        try {
            const progress = {};
            for (let i = 0; i < localStorage.length; i++) {
                const key = localStorage.key(i);
                if (key && key.startsWith('neuralPathways_')) {
                    const storyId = key.replace('neuralPathways_', '');
                    const data = JSON.parse(localStorage.getItem(key));
                    progress[storyId] = data;
                }
            }
            return progress;
        } catch (error) {
            console.error('Error getting all progress:', error);
            return {};
        }
    },

    // Clear all saved progress
    clearAllProgress() {
        try {
            const keys = [];
            for (let i = 0; i < localStorage.length; i++) {
                const key = localStorage.key(i);
                if (key && key.startsWith('neuralPathways_')) {
                    keys.push(key);
                }
            }
            keys.forEach(key => localStorage.removeItem(key));
            return true;
        } catch (error) {
            console.error('Error clearing all progress:', error);
            return false;
        }
    },

    // Check if a story has saved progress
    hasSavedProgress(storyId) {
        return this.loadProgress(storyId) !== null;
    }
};
