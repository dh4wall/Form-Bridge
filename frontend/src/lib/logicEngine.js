export const shouldShowQuestion = (rules, answers) => {
    if (!rules || !rules.conditions || rules.conditions.length === 0) return true;

    const results = rules.conditions.map(condition => {
        const userAnswer = answers[condition.questionKey];
        const targetValue = condition.value;

        if (userAnswer === undefined || userAnswer === null) return false;

        switch (condition.operator) {
            case 'equals': 
                return String(userAnswer).toLowerCase() === String(targetValue).toLowerCase();
            case 'notEquals': 
                return String(userAnswer).toLowerCase() !== String(targetValue).toLowerCase();
            case 'contains': 
                return String(userAnswer).toLowerCase().includes(String(targetValue).toLowerCase());
            default: 
                return false;
        }
    });

    if (rules.logic === 'OR') {
        return results.some(r => r === true);
    }
    return results.every(r => r === true);
};