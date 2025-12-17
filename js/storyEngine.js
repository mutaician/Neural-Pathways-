// ===================================
// STORY ENGINE - Core Story Logic
// ===================================

const StoryEngine = {
    currentStory: null,
    currentNodeId: null,
    nodeHistory: [],

    // Load story data from JSON file
    async loadStory(storyId) {
        try {
            const response = await fetch(`data/${storyId}.json`);
            if (!response.ok) {
                throw new Error(`Failed to load story: ${response.statusText}`);
            }
            const storyData = await response.json();
            this.currentStory = storyData;
            this.nodeHistory = [];
            return storyData;
        } catch (error) {
            console.error('Error loading story:', error);
            return null;
        }
    },

    // Get a specific node from current story
    getCurrentNode(nodeId) {
        if (!this.currentStory) {
            console.error('No story loaded');
            return null;
        }
        
        const node = this.currentStory.nodes[nodeId];
        if (!node) {
            console.error(`Node ${nodeId} not found in story`);
            return null;
        }
        
        return node;
    },

    // Navigate to a specific node
    navigateToNode(nodeId, addToHistory = true) {
        if (addToHistory && this.currentNodeId) {
            this.nodeHistory.push(this.currentNodeId);
        }
        
        this.currentNodeId = nodeId;
        const node = this.getCurrentNode(nodeId);
        
        // Auto-save progress
        if (this.currentStory) {
            Storage.saveProgress(this.currentStory.id, nodeId);
        }
        
        return node;
    },

    // Go back to previous node
    goBack() {
        if (this.nodeHistory.length === 0) {
            return null;
        }
        
        const previousNodeId = this.nodeHistory.pop();
        this.currentNodeId = previousNodeId;
        const node = this.getCurrentNode(previousNodeId);
        
        // Update saved progress
        if (this.currentStory) {
            Storage.saveProgress(this.currentStory.id, previousNodeId);
        }
        
        return node;
    },

    // Check if current node is an ending
    isEnding(node) {
        return node && node.isEnding === true;
    },

    // Reset story to beginning
    reset() {
        if (this.currentStory) {
            this.nodeHistory = [];
            this.currentNodeId = this.currentStory.startNode;
            Storage.saveProgress(this.currentStory.id, this.currentStory.startNode);
            return this.getCurrentNode(this.currentStory.startNode);
        }
        return null;
    },

    // Get progress through story (approximate)
    getProgress() {
        if (!this.currentStory) return 0;
        
        const totalNodes = Object.keys(this.currentStory.nodes).length;
        const visitedNodes = this.nodeHistory.length + 1; // +1 for current node
        
        // Cap at 100%
        return Math.min(100, Math.round((visitedNodes / totalNodes) * 100));
    },

    // Calculate a more accurate progress based on depth
    getDepthProgress() {
        if (!this.currentStory) return 0;
        
        // Simple heuristic: assume average story is 15 nodes deep
        const averageStoryLength = 15;
        const currentDepth = this.nodeHistory.length + 1;
        
        return Math.min(100, Math.round((currentDepth / averageStoryLength) * 100));
    }
};
