export const calculateScore = (initialPrice, currentPrice, prediction) => {
  if (initialPrice === 0) {
    return 0;
  }

  const priceMove = ((currentPrice - initialPrice) / initialPrice) * 100;
  let score = 0;

  const isCorrectPrediction = (prediction === 'positive' && priceMove >= 0) || (prediction === 'negative' && priceMove < 0);

  if (isCorrectPrediction) {
    // 1. Base Points
    score += 10;

    // 2. Performance Bonus
    score += 10 * Math.abs(priceMove / 100);

    // 3. Top Bonus
    if (priceMove >= 10) {
      score += 5;
    }
  }

  return score;
};