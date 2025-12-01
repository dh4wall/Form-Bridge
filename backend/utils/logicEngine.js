export const shouldShowQuestion = (rules, answers) => {
    if (!rules || !rules.conditions || rules.conditions.length === 0) {
        return true;
    }

    const evaluateCondition = (condition) => {
        const userAnswer = answers[condition.questionKey];
        const targetValue = condition.value;

        if (userAnswer === undefined || userAnswer === null) {
            return false;
        }

        const normalizedAnswer = String(userAnswer).toLowerCase();
        const normalizedTarget = String(targetValue).toLowerCase();

        switch (condition.operator) {
            case 'equals': 
                return normalizedAnswer === normalizedTarget;
            case 'notEquals': 
                return normalizedAnswer !== normalizedTarget;
            case 'contains': 
                return normalizedAnswer.includes(normalizedTarget);
            default: 
                return false;
        }
    };

    const results = rules.conditions.map(evaluateCondition);

    return rules.logic === 'OR' 
        ? results.some(r => r === true)
        : results.every(r => r === true);
};