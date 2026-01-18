/**
 * Normalizes a string for comparison.
 * Removes punctuation, extra spaces, and converts to lowercase.
 */
function normalize(str) {
    return str.toLowerCase()
        .replace(/[^\w\s]/g, '')
        .replace(/\b(will|the|to|in|on|at|for|of|by|market|prediction|be|who|win)\b/g, '') // expanded stop words
        .replace(/\s+/g, ' ')
        .trim();
}

/**
 * Calculates the Levenshtein distance between two strings.
 */
function levenshteinDistance(a, b) {
    if (a.length === 0) return b.length;
    if (b.length === 0) return a.length;

    const matrix = [];

    // increment along the first column of each row
    for (let i = 0; i <= b.length; i++) {
        matrix[i] = [i];
    }

    // increment each column in the first row
    for (let j = 0; j <= a.length; j++) {
        matrix[0][j] = j;
    }

    // Fill in the rest of the matrix
    for (let i = 1; i <= b.length; i++) {
        for (let j = 1; j <= a.length; j++) {
            if (b.charAt(i - 1) === a.charAt(j - 1)) {
                matrix[i][j] = matrix[i - 1][j - 1];
            } else {
                matrix[i][j] = Math.min(
                    matrix[i - 1][j - 1] + 1, // substitution
                    Math.min(
                        matrix[i][j - 1] + 1, // insertion
                        matrix[i - 1][j] + 1 // deletion
                    )
                );
            }
        }
    }

    return matrix[b.length][a.length];
}

/**
 * Calculates a similarity score between two strings based on word overlap.
 * Returns a score between 0 and 1.
 */
function calculateSimilarity(str1, str2) {
    const normalized1 = normalize(str1);
    const normalized2 = normalize(str2);

    const words1 = new Set(normalized1.split(' ').filter(w => w.length > 2));
    const words2 = new Set(normalized2.split(' ').filter(w => w.length > 2));

    let jaccardScore = 0;
    if (words1.size > 0 && words2.size > 0) {
        const intersection = new Set([...words1].filter(x => words2.has(x)));
        const union = new Set([...words1, ...words2]);
        jaccardScore = intersection.size / union.size;
    }

    // Levenshtein similarity
    const maxLength = Math.max(normalized1.length, normalized2.length);
    let levenshteinScore = 0;
    if (maxLength > 0) {
        const distance = levenshteinDistance(normalized1, normalized2);
        levenshteinScore = 1 - (distance / maxLength);
    }

    // Weighted average: 40% Jaccard (words), 60% Levenshtein (characters/typos)
    // Adjust weights as needed. 
    return (jaccardScore * 0.4) + (levenshteinScore * 0.6);
}

/**
 * Matches markets from two different platforms.
 * Returns a list of matched pairs.
 */
export function matchMarkets(marketsA, marketsB) {
    const matches = [];
    const usedB = new Set();

    for (const marketA of marketsA) {
        let bestMatch = null;
        let bestScore = 0;

        for (const marketB of marketsB) {
            if (usedB.has(marketB.id)) continue;

            // Simple category check if available and reliable
            // if (marketA.category && marketB.category && marketA.category !== marketB.category) continue;

            const score = calculateSimilarity(marketA.title, marketB.title);

            // Log high-ish scores to see what's happening
            if (score > 0.05) {
                console.log(`Comparing: "${marketA.title}" vs "${marketB.title}" | Score: ${score}`);
            }

            if (score > bestScore) {
                bestScore = score;
                bestMatch = marketB;
            }
        }

        // Threshold for a match. Lowered to 0.1 to find more candidates for demo purposes.
        if (bestScore > 0.1 && bestMatch) {
            matches.push({
                kalshi: marketA,
                polymarket: bestMatch,
                score: bestScore
            });
            usedB.add(bestMatch.id);
        }
    }

    return matches;
}
