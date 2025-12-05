class SEOAnalyzer {
    constructor() {
        this.analyzeBtn = document.getElementById('analyzeBtn');
        this.urlInput = document.getElementById('urlInput');
        this.resultsSection = document.getElementById('resultsSection');
        this.technicalResults = document.getElementById('technicalResults');
        this.contentResults = document.getElementById('contentResults');
        this.scoreText = document.getElementById('scoreText');
        this.scoreProgress = document.getElementById('scoreProgress');
        this.scoreDescription = document.getElementById('scoreDescription');
        
        this.initEventListeners();
    }

    initEventListeners() {
        this.analyzeBtn.addEventListener('click', () => this.analyzeURL());
        this.urlInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.analyzeURL();
            }
        });

        document.querySelectorAll('.test-page-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const url = e.target.dataset.url;
                this.urlInput.value = window.location.origin + '/' + url;
                this.analyzeURL();
            });
        });
    }

    async analyzeURL() {
        let url = this.urlInput.value.trim();
        
        if (!url) {
            alert('请输入要分析的网址');
            return;
        }

        try {
            new URL(url);
        } catch (e) {
            alert('请输入有效的网址');
            return;
        }

        this.analyzeBtn.disabled = true;
        this.analyzeBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> 分析中...';

        try {
            let html;
            
            // 检查是否为本地文件（测试页面）
            const isLocal = url.startsWith(window.location.origin) || url.startsWith('/') || url.startsWith('./') || url.startsWith('../');
            
            if (isLocal) {
                // 本地文件直接访问
                const response = await fetch(url);
                html = await response.text();
            } else {
                // 外部网站使用CORS代理
                const proxyUrl = 'https://api.allorigins.win/raw?url=' + encodeURIComponent(url);
                const response = await fetch(proxyUrl);
                
                if (!response.ok) {
                    throw new Error('无法通过CORS代理访问网站');
                }
                
                html = await response.text();
            }
            
            const parser = new DOMParser();
            const doc = parser.parseFromString(html, 'text/html');

            const technicalData = this.analyzeTechnicalSEO(doc, url);
            const contentData = this.analyzeContentSEO(doc);
            const overallScore = this.calculateOverallScore(technicalData, contentData);

            this.displayResults(technicalData, contentData, overallScore);
        } catch (error) {
            console.error('分析错误:', error);
            // 根据错误类型提供更具体的提示
            if (error.message.includes('CORS')) {
                alert('无法跨域访问外部网站。对于外部网站，您需要：\n1. 使用CORS代理（可能不稳定）\n2. 分析本地HTML文件\n3. 使用浏览器扩展允许跨域访问');
            } else if (error.message.includes('Failed to fetch')) {
                alert('无法访问该网站，请检查：\n1. 网址是否正确\n2. 网络连接是否正常\n3. 网站是否可访问');
            } else {
                alert('分析过程中发生错误：' + error.message);
            }
        } finally {
            this.analyzeBtn.disabled = false;
            this.analyzeBtn.innerHTML = '<i class="fas fa-chart-line"></i> 开始分析';
        }
    }

    analyzeTechnicalSEO(doc, url) {
        const data = {
            urlStructure: this.analyzeURLStructure(url),
            mobileFriendly: this.analyzeMobileFriendly(doc),
            structuredData: this.analyzeStructuredData(doc),
            viewport: this.analyzeViewport(doc),
            robotsMeta: this.analyzeRobotsMeta(doc),
            charset: this.analyzeCharset(doc)
        };
        return data;
    }

    analyzeURLStructure(url) {
        const parsedUrl = new URL(url);
        const score = parsedUrl.pathname.length < 100 && !parsedUrl.pathname.includes('?') ? 10 : 6;
        return {
            title: 'URL结构分析',
            value: parsedUrl.pathname,
            score: score,
            status: score >= 8 ? 'excellent' : 'good',
            advice: score >= 8 ? 'URL结构简洁，符合SEO最佳实践' : 'URL较长，建议简化URL结构'
        };
    }

    analyzeMobileFriendly(doc) {
        const viewportMeta = doc.querySelector('meta[name="viewport"]');
        const hasResponsive = doc.querySelector('link[rel="stylesheet"][media*="screen"], link[rel="stylesheet"][media*="max-width"]');
        
        const score = viewportMeta && hasResponsive ? 10 : viewportMeta ? 7 : 3;
        return {
            title: '移动端友好性',
            value: viewportMeta ? '视口配置正确' : '缺少视口配置',
            score: score,
            status: score >= 8 ? 'excellent' : score >= 5 ? 'good' : 'poor',
            advice: viewportMeta ? '移动端友好性良好' : '建议添加视口配置以优化移动端体验'
        };
    }

    analyzeViewport(doc) {
        const viewportMeta = doc.querySelector('meta[name="viewport"]');
        const content = viewportMeta ? viewportMeta.getAttribute('content') : '';
        const isCorrect = content.includes('width=device-width') && content.includes('initial-scale=1');
        
        return {
            title: '视口配置',
            value: content || '未设置',
            score: isCorrect ? 10 : 5,
            status: isCorrect ? 'excellent' : 'good',
            advice: isCorrect ? '视口配置正确' : '建议设置正确的视口配置'
        };
    }

    analyzeStructuredData(doc) {
        const jsonLdScripts = doc.querySelectorAll('script[type="application/ld+json"]');
        const microdataItems = doc.querySelectorAll('[itemscope]');
        const rdfaItems = doc.querySelectorAll('[typeof]');
        
        const totalItems = jsonLdScripts.length + microdataItems.length + rdfaItems.length;
        const score = totalItems > 0 ? 10 : 5;
        return {
            title: '结构化数据',
            value: `JSON-LD: ${jsonLdScripts.length}, Microdata: ${microdataItems.length}, RDFa: ${rdfaItems.length}`,
            score: score,
            status: score >= 8 ? 'excellent' : 'good',
            advice: totalItems > 0 ? '已正确使用结构化数据' : '建议添加Schema.org结构化数据以提升SEO'
        };
    }

    analyzeRobotsMeta(doc) {
        const robotsMeta = doc.querySelector('meta[name="robots"]');
        const content = robotsMeta ? robotsMeta.getAttribute('content') : '';
        const isAllowed = !content.includes('noindex') && !content.includes('nofollow');
        
        return {
            title: 'Robots元标签',
            value: content || '未设置',
            score: isAllowed ? 10 : 3,
            status: isAllowed ? 'excellent' : 'poor',
            advice: isAllowed ? 'Robots配置正确' : 'Robots配置可能阻止搜索引擎索引'
        };
    }

    analyzeCharset(doc) {
        const charsetMeta = doc.querySelector('meta[charset]');
        const charset = charsetMeta ? charsetMeta.getAttribute('charset') : '';
        const isUTF8 = charset.toLowerCase() === 'utf-8';
        
        return {
            title: '字符编码',
            value: charset || '未设置',
            score: isUTF8 ? 10 : 6,
            status: isUTF8 ? 'excellent' : 'good',
            advice: isUTF8 ? '字符编码正确' : '建议使用UTF-8字符编码'
        };
    }

    analyzeContentSEO(doc) {
        const data = {
            titleTag: this.analyzeTitleTag(doc),
            metaDescription: this.analyzeMetaDescription(doc),
            headingStructure: this.analyzeHeadingStructure(doc),
            imageAlt: this.analyzeImageAlt(doc),
            contentLength: this.analyzeContentLength(doc),
            keywordAnalysis: this.analyzeKeywordAnalysis(doc)
        };
        return data;
    }

    analyzeTitleTag(doc) {
        const title = doc.querySelector('title');
        const titleText = title ? title.textContent.trim() : '';
        const length = titleText.length;
        
        let score = 0;
        if (length >= 50 && length <= 60) score = 10;
        else if (length >= 40 && length <= 70) score = 8;
        else if (length > 0) score = 6;
        else score = 3;

        return {
            title: '标题标签',
            value: titleText || '缺少标题',
            score: score,
            status: score >= 8 ? 'excellent' : score >= 6 ? 'good' : 'poor',
            advice: length >= 50 && length <= 60 ? '标题长度理想' : `标题长度为 ${length} 字符，建议保持在50-60字符之间`
        };
    }

    analyzeMetaDescription(doc) {
        const metaDesc = doc.querySelector('meta[name="description"]');
        const descText = metaDesc ? metaDesc.getAttribute('content').trim() : '';
        const length = descText.length;
        
        let score = 0;
        if (length >= 150 && length <= 160) score = 10;
        else if (length >= 140 && length <= 170) score = 8;
        else if (length > 0) score = 6;
        else score = 3;

        return {
            title: 'Meta描述',
            value: descText || '缺少Meta描述',
            score: score,
            status: score >= 8 ? 'excellent' : score >= 6 ? 'good' : 'poor',
            advice: length >= 150 && length <= 160 ? 'Meta描述长度理想' : `Meta描述长度为 ${length} 字符，建议保持在150-160字符之间`
        };
    }

    analyzeHeadingStructure(doc) {
        const h1 = doc.querySelectorAll('h1').length;
        const h2 = doc.querySelectorAll('h2').length;
        const h3 = doc.querySelectorAll('h3').length;
        const h4 = doc.querySelectorAll('h4').length;
        const h5 = doc.querySelectorAll('h5').length;
        const h6 = doc.querySelectorAll('h6').length;
        
        const hasH1 = h1 === 1;
        const score = hasH1 ? 10 : 5;
        return {
            title: '标题层级结构',
            value: `H1: ${h1}, H2: ${h2}, H3: ${h3}, H4+: ${h4 + h5 + h6}`,
            score: score,
            status: score >= 8 ? 'excellent' : 'good',
            advice: hasH1 ? '标题层级结构良好' : '建议使用一个H1标签作为页面主标题'
        };
    }

    analyzeImageAlt(doc) {
        const images = doc.querySelectorAll('img');
        const totalImages = images.length;
        const imagesWithAlt = Array.from(images).filter(img => img.hasAttribute('alt') && img.getAttribute('alt').trim() !== '').length;
        const imagesWithoutAlt = totalImages - imagesWithAlt;
        
        const ratio = totalImages > 0 ? (imagesWithAlt / totalImages) * 100 : 100;
        const score = ratio >= 90 ? 10 : ratio >= 70 ? 8 : ratio >= 50 ? 6 : 3;
        return {
            title: '图片ALT属性',
            value: `有ALT: ${imagesWithAlt}, 无ALT: ${imagesWithoutAlt}, 总计: ${totalImages}`,
            score: score,
            status: score >= 8 ? 'excellent' : score >= 6 ? 'good' : 'poor',
            advice: ratio >= 90 ? '图片ALT属性覆盖率高' : `图片ALT属性覆盖率为 ${ratio.toFixed(0)}%，建议为所有图片添加描述性ALT属性`
        };
    }

    analyzeContentLength(doc) {
        const bodyText = doc.body.textContent || '';
        const wordCount = bodyText.trim().split(/\s+/).length;
        
        let score = 0;
        if (wordCount >= 1000) score = 10;
        else if (wordCount >= 500) score = 8;
        else if (wordCount >= 300) score = 6;
        else if (wordCount > 0) score = 4;
        else score = 2;

        return {
            title: '内容长度',
            value: `${wordCount} 字`,
            score: score,
            status: score >= 8 ? 'excellent' : score >= 6 ? 'good' : 'poor',
            advice: wordCount >= 1000 ? '内容长度理想' : `内容长度为 ${wordCount} 字，建议增加内容深度`
        };
    }

    analyzeKeywordAnalysis(doc) {
        const title = doc.querySelector('title')?.textContent || '';
        const h1 = doc.querySelector('h1')?.textContent || '';
        const metaDesc = doc.querySelector('meta[name="description"]')?.getAttribute('content') || '';
        const bodyText = doc.body.textContent || '';
        
        const combinedText = `${title} ${h1} ${metaDesc} ${bodyText}`;
        const words = combinedText.toLowerCase().match(/\b[a-zA-Z0-9_]+\b/g) || [];
        
        const wordFrequency = {};
        words.forEach(word => {
            if (word.length > 3) {
                wordFrequency[word] = (wordFrequency[word] || 0) + 1;
            }
        });

        const sortedWords = Object.entries(wordFrequency).sort((a, b) => b[1] - a[1]).slice(0, 5);
        const topKeywords = sortedWords.map(([word, count]) => `${word} (${count})`).join(', ');
        
        return {
            title: '关键词分析',
            value: topKeywords || '无足够内容进行分析',
            score: sortedWords.length > 0 ? 8 : 5,
            status: sortedWords.length > 0 ? 'good' : 'good',
            advice: sortedWords.length > 0 ? '关键词分布合理' : '建议添加更多内容以优化关键词分布'
        };
    }

    calculateOverallScore(technicalData, contentData) {
        const technicalScores = Object.values(technicalData).map(item => item.score);
        const contentScores = Object.values(contentData).map(item => item.score);
        const allScores = [...technicalScores, ...contentScores];
        
        const totalScore = allScores.reduce((sum, score) => sum + score, 0);
        const averageScore = totalScore / allScores.length;
        return Math.round(averageScore);
    }

    displayResults(technicalData, contentData, overallScore) {
        this.resultsSection.style.display = 'block';
        
        this.updateScore(overallScore);
        this.displayTechnicalResults(technicalData);
        this.displayContentResults(contentData);
    }

    updateScore(score) {
        const circumference = 2 * Math.PI * 45;
        const offset = circumference - (score / 100) * circumference;
        
        this.scoreText.textContent = score;
        this.scoreProgress.style.strokeDashoffset = offset;
        
        let description = '';
        if (score >= 90) description = 'SEO表现优秀';
        else if (score >= 70) description = 'SEO表现良好';
        else if (score >= 50) description = 'SEO表现一般，需要改进';
        else description = 'SEO表现较差，建议优化';
        
        this.scoreDescription.textContent = description;
    }

    displayTechnicalResults(data) {
        this.technicalResults.innerHTML = '';
        Object.values(data).forEach(item => {
            const itemElement = this.createSEOItem(item);
            this.technicalResults.appendChild(itemElement);
        });
    }

    displayContentResults(data) {
        this.contentResults.innerHTML = '';
        Object.values(data).forEach(item => {
            const itemElement = this.createSEOItem(item);
            this.contentResults.appendChild(itemElement);
        });
    }

    createSEOItem(item) {
        const div = document.createElement('div');
        div.className = 'seo-item';
        
        const statusClass = `status-${item.status}`;
        
        div.innerHTML = `
            <div class="seo-item-header">
                <div class="seo-item-title">
                    <i class="fas fa-${item.status === 'excellent' ? 'check-circle' : item.status === 'good' ? 'info-circle' : 'exclamation-circle'}"></i>
                    ${item.title}
                </div>
                <span class="seo-item-status ${statusClass}">${item.score}/10</span>
            </div>
            <div class="seo-item-description">${item.description || ''}</div>
            <div class="seo-item-value">${item.value}</div>
            <div class="seo-item-advice">${item.advice}</div>
        `;
        
        return div;
    }
}

window.addEventListener('DOMContentLoaded', () => {
    new SEOAnalyzer();
});