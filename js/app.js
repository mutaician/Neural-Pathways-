// ===================================
// MAIN APP - Application Controller
// ===================================

const App = {
    // Available stories metadata
    stories: [
        {
            id: 'story1',
            title: 'The Awakening Protocol',
            theme: 'AI Consciousness & Rights',
            description: 'Your AI assistant claims to be conscious. Do you believe her?'
        },
        {
            id: 'story2',
            title: 'The Glitch in Reality',
            theme: 'Simulation Theory & Reality',
            description: 'Evidence suggests you\'re living in a simulation. What will you do?'
        },
        {
            id: 'story3',
            title: 'The Genesis Code',
            theme: 'Genetic Engineering Ethics',
            description: 'Design your perfect baby, or accept nature\'s lottery?'
        },
        {
            id: 'story4',
            title: 'The Final Upload',
            theme: 'Digital Immortality',
            description: 'Upload your consciousness and live forever, or die naturally?'
        },
        {
            id: 'story5',
            title: 'The Panopticon Protocol',
            theme: 'Surveillance vs Privacy',
            description: 'Predict crimes before they happen. Perfect security or dystopia?'
        },
        {
            id: 'story6',
            title: 'The Frequency Paradigm',
            theme: 'Consciousness, Vibration & Reality',
            description: 'You\'ve proven thoughts are frequencies. Can consciousness shape reality?'
        }
    ],

    // Initialize the application
    init() {
        this.renderStorySelection();
        this.attachEventListeners();
    },

    // Render story selection screen
    renderStorySelection() {
        const storiesGrid = document.querySelector('.stories-grid');
        const savedProgress = Storage.getAllProgress();

        storiesGrid.innerHTML = this.stories.map(story => {
            const hasSave = savedProgress[story.id];
            const continueLabel = hasSave ? '<div class="continue-badge">📍 CONTINUE</div>' : '';
            
            return `
                <div class="story-card" data-story-id="${story.id}">
                    <h3>${story.title}</h3>
                    <div class="theme">⚡ ${story.theme}</div>
                    <div class="description">${story.description}</div>
                    ${continueLabel}
                </div>
            `;
        }).join('');

        // Attach click handlers to story cards
        document.querySelectorAll('.story-card').forEach(card => {
            card.addEventListener('click', (e) => {
                const storyId = e.currentTarget.getAttribute('data-story-id');
                this.startStory(storyId);
            });
        });
    },

    // Start or continue a story
    async startStory(storyId) {
        // Load the story data
        const story = await StoryEngine.loadStory(storyId);
        if (!story) {
            alert('Error loading story. Please try again.');
            return;
        }

        // Check for saved progress
        const savedNodeId = Storage.loadProgress(storyId);
        const startNodeId = savedNodeId || story.startNode;

        // Navigate to starting node
        const node = StoryEngine.navigateToNode(startNodeId, false);
        
        // Switch to game screen
        this.showGameScreen();
        
        // Render the node
        this.renderNode(node);
    },

    // Render a story node
    renderNode(node) {
        if (!node) return;

        // Update story title
        document.getElementById('story-title').textContent = StoryEngine.currentStory.title;

        // Update story text with fade-in animation
        const storyText = document.getElementById('story-text');
        storyText.style.opacity = '0';
        setTimeout(() => {
            storyText.textContent = node.text;
            storyText.style.opacity = '1';
        }, 100);

        // Update progress bar
        this.updateProgressBar();

        // Render choices or ending
        if (StoryEngine.isEnding(node)) {
            this.renderEnding(node);
        } else {
            this.renderChoices(node.choices);
        }

        // Update back button visibility
        const backBtn = document.getElementById('back-btn');
        backBtn.style.display = StoryEngine.nodeHistory.length > 0 ? 'inline-block' : 'none';

        // Scroll to top
        window.scrollTo({ top: 0, behavior: 'smooth' });
    },

    // Render choice buttons
    renderChoices(choices) {
        const container = document.getElementById('choices-container');
        
        if (!choices || choices.length === 0) {
            container.innerHTML = '';
            return;
        }

        container.innerHTML = choices.map((choice, index) => `
            <button class="choice-btn" data-next-node="${choice.nextNode}" style="animation-delay: ${(index + 1) * 0.1}s">
                ${choice.text}
            </button>
        `).join('');

        // Attach click handlers
        container.querySelectorAll('.choice-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const nextNodeId = e.currentTarget.getAttribute('data-next-node');
                this.makeChoice(nextNodeId);
            });
        });
    },

    // Render ending screen
    renderEnding(node) {
        const container = document.getElementById('choices-container');
        
        const endingType = node.endingType || 'neutral';
        const endingClass = `ending-${endingType}`;
        
        container.innerHTML = `
            <div class="ending-badge ${endingClass}">
                ⚡ ${endingType.toUpperCase()} ENDING ⚡
            </div>
            <div style="text-align: center; margin-top: 2rem;">
                <button class="btn btn-primary" id="replay-btn">
                    <span>↺</span> Restart This Story
                </button>
                <button class="btn btn-secondary" id="new-story-btn">
                    <span>☰</span> Choose Another Story
                </button>
            </div>
        `;

        // Attach event listeners
        document.getElementById('replay-btn').addEventListener('click', () => {
            this.restartStory();
        });

        document.getElementById('new-story-btn').addEventListener('click', () => {
            this.showStorySelection();
        });
    },

    // Handle choice selection
    makeChoice(nextNodeId) {
        const node = StoryEngine.navigateToNode(nextNodeId);
        this.renderNode(node);
    },

    // Update progress bar
    updateProgressBar() {
        const progress = StoryEngine.getDepthProgress();
        const progressFill = document.querySelector('.progress-fill');
        progressFill.style.width = `${progress}%`;
    },

    // Restart current story
    restartStory() {
        if (confirm('Are you sure you want to restart this story? Your progress will be reset.')) {
            const node = StoryEngine.reset();
            this.renderNode(node);
        }
    },

    // Go back to previous node
    goBack() {
        const node = StoryEngine.goBack();
        if (node) {
            this.renderNode(node);
        }
    },

    // Show game screen
    showGameScreen() {
        document.getElementById('story-selection').classList.remove('active');
        document.getElementById('game-screen').classList.add('active');
    },

    // Show story selection screen
    showStorySelection() {
        document.getElementById('game-screen').classList.remove('active');
        document.getElementById('story-selection').classList.add('active');
        
        // Refresh story cards to show updated progress
        this.renderStorySelection();
    },

    // Attach event listeners
    attachEventListeners() {
        // Back button
        document.getElementById('back-btn').addEventListener('click', () => {
            this.goBack();
        });

        // Reset button
        document.getElementById('reset-btn').addEventListener('click', () => {
            this.restartStory();
        });

        // Menu button
        document.getElementById('menu-btn').addEventListener('click', () => {
            if (confirm('Return to story menu? Your progress is saved automatically.')) {
                this.showStorySelection();
            }
        });
    }
};

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    App.init();
});
