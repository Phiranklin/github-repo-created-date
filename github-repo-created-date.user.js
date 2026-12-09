// ==UserScript==
// @name         GitHub Repository Creation Date
// @name:zh-CN   GitHub 仓库创建日期
// @namespace    https://github.com/Phiranklin/github-repo-created-date
// @version      1.0.0
// @description  Display a GitHub repository's creation date next to its name.
// @description:zh-CN  在 GitHub 仓库名称旁显示该仓库的创建日期
// @author       Phiranklin
// @license      MIT
// @homepageURL  https://github.com/Phiranklin/github-repo-created-date
// @supportURL   https://github.com/Phiranklin/github-repo-created-date/issues
// @match        https://github.com/*/*
// @grant        none
// @run-at       document-idle
// @updateURL    https://raw.githubusercontent.com/Phiranklin/github-repo-created-date/main/github-repo-created-date.user.js
// @downloadURL  https://raw.githubusercontent.com/Phiranklin/github-repo-created-date/main/github-repo-created-date.user.js
// ==/UserScript==

(function () {
    'use strict';

    const ELEMENT_ID = 'github-repo-created-at';
    const API_BASE = 'https://api.github.com/repos/';

    let currentRepo = null;
    let requestToken = 0;
    let timer = null;

    // 获取仓库名称
    function getRepositoryName() {
        const meta = document.querySelector(
            'meta[name="octolytics-dimension-repository_nwo"]'
        );

        const repo = meta?.content?.trim();

        return repo && /^[^/]+\/[^/]+$/.test(repo)
            ? repo
            : null;
    }

    // 获取仓库标题 h1
    function getRepositoryTitle(repo) {
        const [owner, name] = repo.split('/');

        // 优先通过仓库链接定位标题
        const links = document.querySelectorAll('h1 a[href]');

        for (const link of links) {
            const path = new URL(link.href).pathname.replace(/\/$/, '');

            if (path.toLowerCase() === `/${owner}/${name}`.toLowerCase()) {
                return link.closest('h1');
            }
        }

        // 兼容新旧 GitHub 页面结构
        const selectors = [
            '[data-testid="repo-header"] h1',
            '[data-testid="repository-header"] h1',
            '#repository-container-header h1',
            'main h1'
        ];

        for (const selector of selectors) {
            const h1 = document.querySelector(selector);

            if (h1 && h1.textContent.trim()) {
                return h1;
            }
        }

        return null;
    }

    // 查找 Public 标签
    function findVisibilityBadge(title) {
        const testIdSelectors = [
            '[data-testid="repo-visibility-label"]',
            '[data-testid="visibility-label"]'
        ];

        for (const selector of testIdSelectors) {
            const badge = title.querySelector(selector) ||
                document.querySelector(selector);

            if (badge) return badge;
        }

        // 兼容旧布局及不同语言
        const visibilityPattern =
            /^(Public|Private|Internal|公开|公共|私有|私人|内部)$/i;

        const candidates = title.querySelectorAll(
            '.Label, [class*="Label"], span'
        );

        for (const element of candidates) {
            if (visibilityPattern.test(element.textContent.trim())) {
                return element;
            }
        }

        return null;
    }

    // 获取插入位置
    function findInsertionPoint(repo) {
        const title = getRepositoryTitle(repo);

        if (!title) {
            console.warn('[GitHub Created Date] Repository title not found');
            return null;
        }

        const badge = findVisibilityBadge(title);

        if (badge) {
            return badge;
        }

        // 找不到 Public 标签时，插入仓库标题末尾
        const repoLink = [...title.querySelectorAll('a[href]')]
            .find(link => {
                const path = new URL(link.href).pathname.replace(/\/$/, '');
                return path.toLowerCase() ===
                    `/${repo}`.toLowerCase();
            });

        return repoLink || title.lastElementChild || title;
    }

    // 创建日期元素
    function createElement(repo) {
        const element = document.createElement('span');

        element.id = ELEMENT_ID;
        element.dataset.repo = repo;

        element.style.cssText = `
            display: inline-block;
            margin-left: 8px;
            color: var(--fgColor-muted, #9198a1);
            font-size: 12px;
            font-weight: 400;
            line-height: 20px;
            white-space: nowrap;
        `;

        return element;
    }

    // 请求 GitHub API
    async function fetchCreatedAt(repo) {
        const url = API_BASE +
            repo.split('/').map(encodeURIComponent).join('/');

        const response = await fetch(url, {
            headers: {
                Accept: 'application/vnd.github+json'
            }
        });

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }

        const data = await response.json();

        if (!data.created_at) {
            throw new Error('created_at not found');
        }

        return data.created_at;
    }

    // 主注入逻辑
    async function inject() {
        const repo = getRepositoryName();

        if (!repo) return;

        const anchor = findInsertionPoint(repo);

        if (!anchor) return;

        let element = document.getElementById(ELEMENT_ID);

        if (element?.dataset.repo === repo) return;

        element?.remove();

        const token = ++requestToken;

        element = createElement(repo);
        element.textContent = 'created at loading...';

        anchor.insertAdjacentElement('afterend', element);

        try {
            const createdAt = await fetchCreatedAt(repo);

            if (
                token !== requestToken ||
                getRepositoryName() !== repo ||
                !element.isConnected
            ) {
                return;
            }

            const date = new Date(createdAt);

            element.textContent =
                `created at ${date.toISOString().slice(0, 10)}`;

            element.title = `Created at ${date.toISOString()}`;

            console.info(
                '[GitHub Created Date] Success:',
                repo,
                createdAt
            );

        } catch (error) {
            if (token !== requestToken) return;

            element.textContent = 'created at unavailable';
            element.title = error.message;

            console.error(
                '[GitHub Created Date] Failed:',
                repo,
                error
            );
        }
    }

    // 防抖
    function scheduleInjection(delay = 300) {
        clearTimeout(timer);
        timer = setTimeout(inject, delay);
    }

    // 监听 DOM 变化
    function observePage() {
        const observer = new MutationObserver(() => {
            const repo = getRepositoryName();

            if (repo !== currentRepo) {
                currentRepo = repo;
                requestToken++;
                scheduleInjection();
                return;
            }

            const element = document.getElementById(ELEMENT_ID);

            if (repo && !element) {
                scheduleInjection();
            }
        });

        observer.observe(document.documentElement, {
            childList: true,
            subtree: true
        });

        document.addEventListener('turbo:load', () => {
            scheduleInjection();
        });

        document.addEventListener('turbo:render', () => {
            scheduleInjection();
        });

        window.addEventListener('popstate', () => {
            scheduleInjection();
        });
    }

    // 初始化
    function init() {
        currentRepo = getRepositoryName();

        observePage();
        inject();

        console.info('[GitHub Created Date] Script initialized');
    }

    init();

})();