/**
 * Portfolio GitHub Integration Script
 * Performs dynamic fetching of profile info and repositories from GitHub API
 * Implements premium hover mouse-glow, floating particles, and scroll reveals.
 */

document.addEventListener('DOMContentLoaded', () => {
    const githubUsername = 'keerthidevakarpagam16';
    const profileUrl = `https://api.github.com/users/${githubUsername}`;
    const reposUrl = `https://api.github.com/users/${githubUsername}/repos?sort=updated&per_page=100`;

    // Elements
    const avatarImg = document.getElementById('github-avatar');
    const nameEl = document.getElementById('github-name');
    const usernameEl = document.getElementById('github-username');
    const bioEl = document.getElementById('github-bio');
    const followersEl = document.getElementById('github-followers');
    const followingEl = document.getElementById('github-following');
    const reposEl = document.getElementById('github-repos');
    const starsEl = document.getElementById('github-stars');
    const reposContainer = document.getElementById('repos-container');
    const githubCard = document.querySelector('.github-profile-card');

    // Run Initialization
    initEffects();
    fetchGithubData();

    /**
     * Fetch profile details and public repositories from GitHub REST API
     */
    async function fetchGithubData() {
        try {
            // Concurrent fetches for profile & repos
            const [profileRes, reposRes] = await Promise.all([
                fetch(profileUrl),
                fetch(reposUrl)
            ]);

            if (!profileRes.ok || !reposRes.ok) {
                throw new Error(`API error: Profile status ${profileRes.status}, Repos status ${reposRes.status}`);
            }

            const profileData = await profileRes.json();
            const reposData = await reposRes.json();

            // Calculate Total Stars across all public repos
            const totalStars = reposData.reduce((acc, repo) => acc + repo.stargazers_count, 0);

            // Update UI elements with fetched data
            updateProfileUI(profileData, totalStars);
            updateReposUI(reposData);

        } catch (error) {
            console.error('Failed to load GitHub data:', error);
            showFallbackUI();
        }
    }

    /**
     * Update the GitHub Profile Card elements
     */
    function updateProfileUI(data, totalStars) {
        if (data.avatar_url) avatarImg.src = data.avatar_url;
        if (data.name) nameEl.textContent = data.name;
        if (data.login) usernameEl.textContent = `@${data.login}`;
        if (data.bio) bioEl.textContent = data.bio;
        
        followersEl.textContent = formatNumber(data.followers);
        followingEl.textContent = formatNumber(data.following);
        reposEl.textContent = formatNumber(data.public_repos);
        starsEl.textContent = formatNumber(totalStars);

        // Animate the numbers incrementing
        animateNumber(followersEl, data.followers);
        animateNumber(followingEl, data.following);
        animateNumber(reposEl, data.public_repos);
        animateNumber(starsEl, totalStars);
    }

    /**
     * Update the repositories grid with the latest 6 non-fork repositories
     */
    function updateReposUI(repos) {
        // Filter out fork repositories and sort by push date
        const originalRepos = repos
            .filter(repo => !repo.fork)
            .slice(0, 6);

        // Clear loading shimmer skeleton cards
        reposContainer.innerHTML = '';

        if (originalRepos.length === 0) {
            reposContainer.innerHTML = `
                <div class="github-no-repos">
                    <p>No public repositories found on this account.</p>
                </div>
            `;
            return;
        }

        originalRepos.forEach(repo => {
            const date = new Date(repo.updated_at).toLocaleDateString(undefined, {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
            });

            const repoCard = document.createElement('div');
            repoCard.className = 'repo-card';
            repoCard.innerHTML = `
                <div class="repo-card-glow"></div>
                <div class="repo-header">
                    <span class="repo-icon">📂</span>
                    <h3 class="repo-name">${repo.name}</h3>
                </div>
                <p class="repo-desc">${repo.description || 'No description provided.'}</p>
                
                <div class="repo-stats-row">
                    <span class="repo-lang">
                        <span class="lang-color" style="background-color: ${getLangColor(repo.language)}"></span>
                        ${repo.language || 'Markdown'}
                    </span>
                    <span class="repo-stat">⭐ ${repo.stargazers_count}</span>
                    <span class="repo-stat">🍴 ${repo.forks_count}</span>
                </div>
                <div class="repo-footer">
                    <span class="repo-updated">Updated: ${date}</span>
                    <a href="${repo.html_url}" target="_blank" class="repo-link-btn">View Repo ➔</a>
                </div>
            `;

            reposContainer.appendChild(repoCard);
            
            // Add mouse-move glow effect on newly created repo card
            bindGlowEffect(repoCard);
            
            // Bind Scroll Reveal to the new card
            revealObserver.observe(repoCard);
        });
    }

    /**
     * High fidelity Fallback UI displayed when the GitHub API limit is hit or network fails
     */
    function showFallbackUI() {
        // Populate profile with fallback/stored state
        followersEl.textContent = '10+';
        followingEl.textContent = '15+';
        reposEl.textContent = '8';
        starsEl.textContent = '2';
        bioEl.textContent = 'Aspiring Frontend Developer | Full Stack Developer | UI/UX Designer | Java Developer';

        // Display beautiful fallback cards for repos
        reposContainer.innerHTML = `
            <div class="github-fallback-message">
                <div class="fallback-icon">⚠️</div>
                <h3>Unable to Fetch Live GitHub Repositories</h3>
                <p>The GitHub API limit might be temporarily reached or there is a network issue. You can browse my work directly on my official GitHub profile instead.</p>
                <a href="https://github.com/keerthidevakarpagam16" target="_blank" class="github-fallback-btn">Browse Repositories on GitHub</a>
            </div>
        `;
    }

    /**
     * Number ticking animation
     */
    function animateNumber(element, target) {
        if (isNaN(target) || target <= 0) return;
        let current = 0;
        const duration = 1200; // ms
        const stepTime = Math.max(Math.floor(duration / target), 15);
        const increment = Math.ceil(target / (duration / stepTime));
        
        const timer = setInterval(() => {
            current += increment;
            if (current >= target) {
                element.textContent = formatNumber(target);
                clearInterval(timer);
            } else {
                element.textContent = formatNumber(current);
            }
        }, stepTime);
    }

    /**
     * Formatting numbers (e.g. 1000 -> 1K)
     */
    function formatNumber(num) {
        if (num >= 1000) {
            return (num / 1000).toFixed(1) + 'K';
        }
        return num;
    }

    /**
     * Mapping language colors dynamically
     */
    function getLangColor(lang) {
        const colors = {
            'JavaScript': '#f1e05a',
            'HTML': '#e34c26',
            'CSS': '#563d7c',
            'Java': '#b07219',
            'Python': '#3572A5',
            'TypeScript': '#3178c6',
            'C++': '#f34b7d',
            'C': '#555555'
        };
        return colors[lang] || '#8b949e';
    }

    /**
     * Mouse-follow glow effect binding
     */
    function bindGlowEffect(card) {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            card.style.setProperty('--mouse-x', `${x}px`);
            card.style.setProperty('--mouse-y', `${y}px`);
        });
    }

    // Intersection Observer for Scroll Reveals
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('reveal-active');
            }
        });
    }, { threshold: 0.1 });

    /**
     * Initialize mouse glows, scroll reveals, and particles
     */
    function initEffects() {
        // Bind mouse glow to static elements
        if (githubCard) {
            bindGlowEffect(githubCard);
            revealObserver.observe(githubCard);
        }

        const githubSection = document.getElementById('github');
        if (githubSection) {
            revealObserver.observe(githubSection);
            
            // Generate Particle background elements
            createParticles(githubSection);
        }
    }

    /**
     * Dynamically creates floating background particles for depth
     */
    function createParticles(container) {
        const particleCount = 20;
        const particleContainer = document.createElement('div');
        particleContainer.className = 'github-particles';
        
        for (let i = 0; i < particleCount; i++) {
            const particle = document.createElement('div');
            particle.className = 'particle';
            
            const size = Math.random() * 6 + 2;
            const left = Math.random() * 100;
            const top = Math.random() * 100;
            const delay = Math.random() * 10;
            const duration = Math.random() * 15 + 10;
            
            particle.style.width = `${size}px`;
            particle.style.height = `${size}px`;
            particle.style.left = `${left}%`;
            particle.style.top = `${top}%`;
            particle.style.animationDelay = `${delay}s`;
            particle.style.animationDuration = `${duration}s`;
            
            particleContainer.appendChild(particle);
        }
        container.appendChild(particleContainer);
    }
});
