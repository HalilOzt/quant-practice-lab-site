import { TOPICS, compare, select, multi, num, set } from './items.js'
import { CHALLENGE } from './challenge.js'
import { REFRESH } from './refresh.js'

export { TOPICS, COMPARISONS } from './items.js'
export const TYPES = {
  comparison: 'Quantitative Comparison',
  single: 'Select One Answer',
  multiple: 'Select One or More Answers',
  number: 'Numeric Entry',
}
const [A, L, G, D] = TOPICS

const foundation = [
  compare('f01', A, 'A café raises the price of a sandwich from $8 to $10.', ['The percent increase in the price', '20%'], 0, 'The increase is $2 on an original price of $8. The percent increase is 2 ÷ 8 = 25%, which exceeds 20%.'),
  compare('f02', A, 'm is a positive multiple of 6.', ['The remainder when m is divided by 3', '1'], 1, 'Every multiple of 6 is divisible by 3, so the remainder in Quantity A is 0.'),
  compare('f03', L, 'The real number x satisfies −2 < x < 2.', ['x²', 'x'], 3, 'For x = 1/2, x² = 1/4 is smaller than x. For x = −1, x² = 1 is larger than x. Both values satisfy the given interval.'),
  compare('f04', L, '3(x − 4) = 21', ['x', '11'], 2, 'Dividing by 3 gives x − 4 = 7. Adding 4 gives x = 11.'),
  compare('f05', G, 'A square has perimeter 32. A rectangle measures 6 by 10.', ['The area of the square', 'The area of the rectangle'], 0, 'The square has side 32 ÷ 4 = 8 and area 64. The rectangle has area 6 × 10 = 60.'),
  compare('f06', G, 'The sides of a triangle have lengths 5, 7, and x.', ['x', '8'], 3, 'The triangle inequality gives 2 < x < 12. Both 7 and 9 are possible values of x, so the comparison can change.'),
  compare('f07', D, 'The five values in a list are 2, 4, 4, 8, and 12.', ['The mean of the list', 'The median of the list'], 0, 'The mean is (2 + 4 + 4 + 8 + 12) ÷ 5 = 6. The median is the middle value, 4.'),
  compare('f08', D, 'A jar contains 3 green and 9 yellow marbles. One marble is drawn at random.', ['The probability that it is green', '1/4'], 2, 'There are 12 marbles in total, of which 3 are green. The probability is 3/12 = 1/4.'),
  select('f09', A, 'A studio mixes 3 liters of blue paint with every 2 liters of white paint. How many liters of white paint are needed for 18 liters of blue paint?', ['6', '9', '10', '12', '15'], '12', 'The amount of blue paint is 18 ÷ 3 = 6 times the basic amount. The studio therefore needs 6 × 2 = 12 liters of white paint.'),
  select('f10', A, 'A printer produces 36 pages in 4 minutes at a constant rate. At that rate, how many pages will it produce in 11 minutes?', ['81', '88', '90', '96', '99'], '99', 'The printer produces 36 ÷ 4 = 9 pages per minute. In 11 minutes it prints 9 × 11 = 99 pages.'),
  select('f11', L, 'A delivery service charges a flat fee of $6 plus $2.50 per kilometer. If a delivery costs $21, how many kilometers did it cover?', ['4', '5', '6', '7', '8'], '6', 'The distance charge is $21 − $6 = $15. Dividing by $2.50 per kilometer gives 6 kilometers.'),
  select('f12', L, 'What is the slope of the line through (−2, 5) and (4, 2)?', ['−2', '−1/2', '1/2', '2', '3'], '−1/2', 'The change in y is 2 − 5 = −3 and the change in x is 4 − (−2) = 6. The slope is −3/6 = −1/2.'),
  select('f13', G, 'The triangle shown has a base of length 14 and a perpendicular height of 9. What is its area?', ['46', '56', '63', '72', '126'], '63', 'The area of a triangle is half its base times its perpendicular height: 14 × 9 ÷ 2 = 63.', { kind: 'triangle', alt: 'Triangle with a base of 14 and a perpendicular height of 9' }),
  select('f14', G, 'A circular garden has circumference 18π meters. What is its area, in square meters?', ['18π', '36π', '72π', '81π', '324π'], '81π', 'From 2πr = 18π, the radius is 9 meters. The area is πr² = 81π square meters.'),
  select('f15', D, 'A store sold 4, 7, 7, 9, and 13 bicycles on five consecutive days. What is the range of these five counts?', ['4', '6', '7', '8', '9'], '9', 'The range is the greatest count minus the least count, or 13 − 4 = 9.'),
  select('f16', D, 'A lunch counter offers 4 sandwiches and 3 sides. How many different lunches contain exactly one sandwich and one side?', ['7', '9', '12', '16', '24'], '12', 'For each of the 4 sandwiches there are 3 possible sides, giving 4 × 3 = 12 lunches.'),
  multi('f17', A, 'Which of the following integers are divisible by both 4 and 6? Select all that apply.', ['8', '12', '18', '24', '30', '36'], ['12', '24', '36'], 'A number divisible by both 4 and 6 is a multiple of their least common multiple, 12. The listed multiples are 12, 24, and 36.'),
  multi('f18', L, 'Which of the following values of x satisfy |x − 2| ≤ 3? Select all that apply.', ['−2', '−1', '0', '4', '5', '6'], ['−1', '0', '4', '5'], 'The inequality is equivalent to −3 ≤ x − 2 ≤ 3, or −1 ≤ x ≤ 5.'),
  multi('f19', G, 'Which of the following could be the lengths of the sides of a triangle? Select all that apply.', ['2, 3, 5', '3, 4, 6', '4, 5, 7', '4, 4, 9', '6, 6, 6'], ['3, 4, 6', '4, 5, 7', '6, 6, 6'], 'The two shorter sides must sum to more than the longest side. That is true for 3 + 4 > 6, 4 + 5 > 7, and 6 + 6 > 6.'),
  multi('f20', D, 'The values in a list are 1, 4, 4, 7, and 9. Which statements are true? Select all that apply.', ['The median is 4.', 'The mean is 5.', 'The range is 7.', 'The only mode is 4.', 'The sum is 24.'], ['The median is 4.', 'The mean is 5.', 'The only mode is 4.'], 'The middle value and only repeated value are both 4. The sum is 25, so the mean is 5. The range is 9 − 1 = 8.'),
  num('f21', A, 'After a 15% discount, a jacket costs $68. What was the original price, in dollars?', '80', 'The sale price is 85% of the original price. Dividing 68 by 0.85 gives 80.'),
  num('f22', L, 'What number must be added to 8 so that the result is three times that number?', '4', 'If the number is n, then 8 + n = 3n. Thus 8 = 2n and n = 4.'),
  num('f23', G, 'A rectangular storage box has length 8 and width 5. Its volume is 240 cubic units. What is its height?', '6', 'The base area is 8 × 5 = 40. The height is the volume divided by the base area, or 240 ÷ 40 = 6.'),
  num('f24', D, 'A spinner has eight equal sectors numbered 1 through 8. What is the probability of spinning a number greater than 5? Enter a fraction.', [3, 8], 'The favorable outcomes are 6, 7, and 8. These are three of the eight equally likely outcomes, so the probability is 3/8.'),
]

const standard = [
  compare('s01', A, 'n is a positive integer. When n is divided by 7, the remainder is 3.', ['The remainder when 2n + 5 is divided by 7', '5'], 1, 'Write n = 7k + 3. Then 2n + 5 = 14k + 11 = 7(2k + 1) + 4. The remainder is 4.'),
  compare('s02', A, 'A positive amount rises by 25% and then falls by 20% of the increased amount.', ['The final amount', 'The original amount'], 2, 'The two percentage changes multiply the amount by 1.25 × 0.80 = 1, so the original amount is restored.'),
  compare('s03', L, 'The real numbers x and y satisfy x + y = 12 and x > y.', ['x² − y²', '48'], 3, 'The difference of squares equals 12(x − y). For x = 7 and y = 5 it is 24. For x = 9 and y = 3 it is 72.'),
  compare('s04', L, 'The equation of a line is 3x + 2y = 12.', ['The line’s positive x-intercept', 'The line’s positive y-intercept'], 1, 'Setting y = 0 gives x = 4. Setting x = 0 gives y = 6.'),
  compare('s05', G, 'A rectangle has diagonal length 13 and one side of length 5.', ['The area of the rectangle', '60'], 2, 'The other side is √(13² − 5²) = √144 = 12, so the area is 5 × 12 = 60.'),
  compare('s06', G, 'Two similar triangles have corresponding side lengths in the ratio 2 to 5.', ['The larger area divided by the smaller area', '6'], 0, 'Areas scale by the square of the corresponding side ratio, so the ratio is (5/2)² = 25/4 = 6.25.'),
  compare('s07', D, 'List R contains 4, 6, 8, 10, and 12. List S contains 0, 4, 8, 12, and 16.', ['The standard deviation of List R', 'The standard deviation of List S'], 1, 'Both lists have mean 8. Each distance from 8 in List S is twice the corresponding distance in List R, so the standard deviation of S is twice as large.'),
  compare('s08', D, 'Exactly 18 of 30 hikers carry a map and exactly 16 carry a compass.', ['The number who carry both a map and a compass', '8'], 3, 'The overlap can range from 18 + 16 − 30 = 4 to min(18, 16) = 16. The information permits values below and above 8.'),
  select('s09', A, 'A machine fills a tank in 6 hours, and a second machine fills the same tank in 9 hours. Working together at their constant rates, how many hours do they need to fill the tank?', ['3', '18/5', '4', '9/2', '15/2'], '18/5', 'Their combined rate is 1/6 + 1/9 = 5/18 of the tank per hour. The time for one tank is its reciprocal, 18/5 hours.'),
  select('s10', A, 'For what least positive integer n is 45n the square of an integer?', ['2', '3', '5', '9', '15'], '5', 'Since 45 = 3² × 5, multiplication by 5 makes all prime exponents even. A multiplier that is not divisible by 5 cannot do this.'),
  select('s11', L, 'A theater sells 42 tickets. Adult tickets cost $14, youth tickets cost $9, and total revenue is $488. How many adult tickets were sold?', ['18', '20', '22', '24', '26'], '22', 'If all tickets were youth tickets, revenue would be 42 × 9 = $378. Each adult ticket adds $5, so the number is (488 − 378) ÷ 5 = 22.'),
  select('s12', L, 'A parabola has equation y = (x − 3)² − 16. What is the distance between its two x-intercepts?', ['4', '6', '7', '8', '16'], '8', 'At y = 0, (x − 3)² = 16, so x − 3 = ±4. The intercepts are at x = −1 and x = 7, which are 8 units apart.'),
  select('s13', G, 'A right circular cylinder has radius 4. A second cylinder has twice the first cylinder’s height and three-fourths its radius. What is the ratio of the second cylinder’s volume to the first cylinder’s volume?', ['3/4', '9/16', '9/8', '3/2', '2'], '9/8', 'Cylinder volume is πr²h. The radius factor is squared, and the height factor is doubled, producing (3/4)² × 2 = 9/8.'),
  select('s14', G, 'A sector with central angle 75° is cut from a circle of radius 12. What is the length of the curved edge of the sector?', ['4π', '5π', '6π', '10π', '30π'], '5π', 'The curved edge is 75/360 of the circle’s circumference. Multiplying 75/360 by 24π gives 5π.', { kind: 'sector', alt: 'Circle sector with a central angle of 75 degrees and radius 12' }),
  select('s15', D, 'A bag contains 5 red counters and 3 blue counters. Two counters are drawn at random without replacement. What is the probability that they have different colors?', ['15/64', '3/8', '5/14', '15/28', '5/8'], '15/28', 'There are 5 × 3 = 15 red-blue pairs and 8 × 7 ÷ 2 = 28 equally likely unordered pairs. The probability is 15/28.'),
  select('s16', D, 'On a certain exam, scores are normally distributed with a mean of 70 and a standard deviation of 8. Approximately what percent of scores lie between 62 and 86? Use 68% within one standard deviation and 95% within two.', ['68%', '72%', '81.5%', '89%', '95%'], '81.5%', 'The interval extends one standard deviation below the mean and two above. Symmetry gives 68% ÷ 2 below the mean and 95% ÷ 2 above, totaling 81.5%.'),
  multi('s17', A, 'Which of the following could be the greatest common divisor of two positive integers with least common multiple 36? Select all that apply.', ['4', '6', '8', '9', '12', '16'], ['4', '6', '9', '12'], 'The greatest common divisor must divide the least common multiple. Each listed divisor of 36 is attainable by using that divisor and 36 as the pair.'),
  multi('s18', L, 'For which values of x is (x − 1)(x + 4) ≤ 0? Select all that apply.', ['−5', '−4', '−2', '0', '1', '3'], ['−4', '−2', '0', '1'], 'The roots are −4 and 1. The product is negative between the roots and zero at either root, so the solution is the closed interval from −4 to 1.'),
  multi('s19', G, 'A rectangle has positive integer side lengths and an area of 48. Select the four values that could be its perimeter.', ['26', '28', '32', '38', '42', '52'], ['28', '32', '38', '52'], 'The unordered side pairs are (1, 48), (2, 24), (3, 16), (4, 12), and (6, 8). The perimeters are 98, 52, 38, 32, and 28.'),
  multi('s20', D, 'A list of five integers is 3, 5, 8, 10, and x. Its median is 8. Which of the following could be the mean? Select all that apply.', ['6', '6.8', '7', '7.4', '8'], ['6.8', '7', '7.4', '8'], 'The median remains 8 precisely when x ≥ 8. The mean is (26 + x)/5. The proposed means 6, 6.8, 7, 7.4, and 8 require x = 4, 8, 9, 11, and 14, respectively.'),
  num('s21', A, 'A cyclist travels 18 kilometers at 12 kilometers per hour and returns over the same route at 24 kilometers per hour. What is the cyclist’s average speed for the round trip, in kilometers per hour?', '16', 'Total distance is 36 kilometers. Total time is 18/12 + 18/24 = 2.25 hours. Dividing 36 by 2.25 gives 16.'),
  num('s22', L, 'A linear function f satisfies f(−2) = 7 and f(4) = −5. What is f(7)?', '−11', 'The slope is (−5 − 7)/(4 + 2) = −2. Increasing the input from 4 to 7 decreases the output by 6, so f(7) = −11.'),
  num('s23', G, 'A line passes through (0, 12) and (8, 0). Together with the two coordinate axes, the line encloses a triangle. What is the area of the triangle?', '48', 'The intercepts give perpendicular legs of lengths 8 and 12. The area is 8 × 12 ÷ 2 = 48.'),
  num('s24', D, 'A committee of 2 people is chosen at random from 4 designers and 3 engineers. What is the probability that both members have the same role? Enter a fraction.', [3, 7], 'There are 6 designer pairs and 3 engineer pairs. Of the 7 × 6 ÷ 2 = 21 possible pairs, 9 have the same role, giving 9/21 = 3/7.'),
]

const advanced = [
  compare('h01', A, 'Positive integers a and b have greatest common divisor 6 and least common multiple 180.', ['ab', '1,080'], 2, 'For two positive integers, their product is the product of their greatest common divisor and least common multiple. Thus ab = 6 × 180 = 1,080.'),
  compare('h02', A, 'Positive integers p and q are distinct primes and p + q is odd.', ['The remainder when pq is divided by 4', '2'], 2, 'Exactly one prime must be even, so it is 2. The other is odd, of the form 2k + 1. Their product is 4k + 2.'),
  compare('h03', L, 'Real numbers x and y satisfy xy = 9 and x + y > 0.', ['x + y', '8'], 3, 'For x = y = 3, the sum is 6. For x = 1 and y = 9, the sum is 10. Both pairs meet the conditions.'),
  compare('h04', L, 'Two distinct real numbers r and s are roots of x² − 10x + 19 = 0.', ['(r − s)²', '25'], 1, 'The sum of the roots is 10 and their product is 19. Hence (r − s)² = (r + s)² − 4rs = 100 − 76 = 24.'),
  compare('h05', G, 'A square is inscribed in a circle of radius r, where r > 0.', ['The area inside the circle but outside the square', 'Half the area of the square'], 0, 'The square’s diagonal is 2r, so its area is 2r² and half its area is r². The remaining area is (π − 2)r², which is greater than r² because π > 3.'),
  compare('h06', G, 'A rectangle has perimeter 40 and integer side lengths. One side is longer than 12.', ['The area of the rectangle', '85'], 3, 'The side lengths sum to 20. The valid pair 13 and 7 gives an area of 91, while the valid pair 14 and 6 gives an area of 84.'),
  compare('h07', D, 'A list of six distinct numbers has mean 20. Its two largest values are removed.', ['The mean of the remaining numbers', '20'], 1, 'The average of the two largest numbers is strictly greater than the average of the other four. The original mean, a weighted average of those two means, is therefore greater than the remaining mean.'),
  compare('h08', D, 'Independent events E and F have probabilities 0.4 and 0.7, respectively.', ['The probability that exactly one of E and F occurs', '1/2'], 0, 'Exactly one event occurs with probability 0.4 × 0.3 + 0.6 × 0.7 = 0.54, which exceeds 1/2.'),
  select('h09', A, 'A shipment is 30% copper by mass. After 12 kilograms of pure copper are added, the mixture is 45% copper by mass. What was the mass of the original shipment, in kilograms?', ['36', '40', '44', '48', '60'], '44', 'For original mass m, the copper balance is 0.30m + 12 = 0.45(m + 12). Thus 6.60 = 0.15m and m = 44.'),
  select('h10', A, 'What is the least positive integer with exactly 12 positive divisors that is divisible by 18?', ['18', '36', '54', '72', '90'], '72', 'The first four positive multiples of 18 have factorizations 2 × 3², 2² × 3², 2 × 3³, and 2³ × 3². Their divisor counts are 6, 9, 8, and 12, respectively, by multiplying one more than each exponent.'),
  select('h11', L, 'For which value of k does the system 2x + ky = 8 and 3x − 6y = 12 have infinitely many solutions?', ['−6', '−4', '−3', '3', '4'], '−4', 'The second equation must be 3/2 times the first. Equating the y-coefficients gives (3/2)k = −6, so k = −4.'),
  select('h12', L, 'For x > 0, x + 1/x = 5. What is x³ + 1/x³?', ['65', '95', '100', '110', '125'], '110', 'Cubing x + 1/x gives x³ + 1/x³ + 3(x + 1/x). Thus the desired sum is 5³ − 3 × 5 = 110.'),
  select('h13', G, 'A square has sides of length 10. Its four corners are cut off by joining the midpoints of consecutive sides, forming a smaller square. What is the radius of the largest circle that fits inside the smaller square?', ['5/2', '5√2/2', '5', '5√2', '10'], '5√2/2', 'Two adjacent midpoints are 5 units apart horizontally and 5 vertically, so the smaller square has side 5√2. An inscribed circle has radius half the side length.', { kind: 'square', alt: 'Square with side length 10 and a smaller square formed by joining its four side midpoints' }),
  select('h14', G, 'Points A = (0, 0) and B = (6, 0) are vertices of a triangle. Vertex C lies above the x-axis on the line y = 2x − 1. If the triangle has area 21, what is the x-coordinate of C?', ['3', '7/2', '4', '9/2', '5'], '4', 'The base AB has length 6, so 21 = (6 × height)/2 and the height is 7. At C, y = 7, giving 7 = 2x − 1 and x = 4.'),
  select('h15', D, 'A club chooses a president and a treasurer from 6 members. Neither person may hold both offices. If two particular members refuse to serve together, how many different assignments are possible?', ['20', '24', '26', '28', '29'], '28', 'There are 6 × 5 = 30 ordered assignments. The incompatible members can be assigned the two offices in exactly two orders, both excluded, leaving 28.'),
  select('h16', D, 'In a survey, 60% of respondents commute by train. Of train commuters, 30% read during the commute. Of all other respondents, 10% read during the commute. Among respondents who read during their commute, what fraction commute by train?', ['3/11', '9/22', '3/5', '9/11', '9/10'], '9/11', 'Train commuters who read are 0.60 × 0.30 = 0.18 of all respondents. Other commuters who read are 0.40 × 0.10 = 0.04. The desired fraction is 0.18/0.22 = 9/11.'),
  multi('h17', A, 'For which of the following positive integers n is n² − 1 divisible by 24? Select all that apply.', ['3', '5', '7', '9', '11', '13'], ['5', '7', '11', '13'], 'For odd n, (n − 1)(n + 1) is divisible by 8 because one neighbor is a multiple of 4 and the other is even. It is divisible by 3 exactly when n is not a multiple of 3.'),
  multi('h18', L, 'For which values of x is (x − 2)/(x + 1) ≥ 2? Select all that apply.', ['−6', '−4', '−3', '−2', '−1', '0'], ['−4', '−3', '−2'], 'Subtracting 2 yields (−x − 4)/(x + 1) ≥ 0. The numerator is zero at −4 and the denominator is zero at −1. Testing the resulting intervals gives −4 ≤ x < −1.'),
  multi('h19', G, 'A right triangle has positive integer leg lengths and area 24. Which of the following could be its hypotenuse? Select all that apply.', ['10', '11', '13', '√265', '√580'], ['10', '√265', '√580'], 'The leg lengths multiply to 48. The pairs (6, 8), (4, 12), (3, 16), (2, 24), and (1, 48) yield hypotenuses 10, √160, √265, √580, and √2305.'),
  multi('h20', D, 'A list of 7 observations has mean 18 and median 16. The two largest observations are 26 and 29. Which statements must be true? Select all that apply.', ['The five remaining observations have mean 14.2.', 'The original list contains an observation of 16.', 'The original minimum is at most 12.', 'Removing the two largest observations leaves the median unchanged.'], ['The five remaining observations have mean 14.2.', 'The original list contains an observation of 16.'], 'The remaining sum is 7 × 18 − 26 − 29 = 71, so the mean is 14.2. The fourth value is 16. The valid list 13, 13, 13, 16, 16, 26, 29 has minimum 13, and its median drops to 13 after the two removals.'),
  num('h21', A, 'How many integers from 1 through 240, inclusive, are divisible by exactly one of 6 and 10?', '48', 'There are 40 multiples of 6 and 24 multiples of 10. The 8 multiples of 30 are counted in both totals and must be excluded from both, leaving 40 + 24 − 16 = 48.'),
  num('h22', L, 'A quadratic function has roots −3 and 7. Its graph passes through the point (1, −24). What is the minimum value of the function?', '−25', 'Write f(x) = a(x + 3)(x − 7). The point (1, −24) gives a = 1. The vertex is halfway between the roots at x = 2, and f(2) = 5 × (−5) = −25.'),
  num('h23', G, 'A cube with side length 6 is painted on all faces and cut into unit cubes. How many of the unit cubes have exactly two painted faces?', '48', 'Exactly two faces are painted on cubes along edges, excluding corners. Each of 12 edges has 6 − 2 = 4 such cubes, giving 48.'),
  num('h24', D, 'A fair six-sided die is rolled twice. Given that the sum of the rolls is greater than 8, what is the probability that one roll was a 6 and the other roll was less than 6? Enter a fraction.', [3, 5], 'The possible sums 9, 10, 11, and 12 have 4, 3, 2, and 1 ordered outcomes. Six of these contain one 6 and one of 3, 4, or 5. Thus the probability is 6/10 = 3/5.'),
]

const foundationSets = [
  set('city-bikes', 'Bicycle rentals by station', {
    kind: 'table', headers: ['Station', 'Saturday', 'Sunday'],
    rows: [['Central', 120, 150], ['Harbor', 80, 100], ['Park', 90, 135], ['Market', 110, 90]],
  }, [
    select('f25', D, 'How many rentals were made at all four stations combined on Saturday?', ['380', '390', '400', '410', '420'], '400', 'Add 120 + 80 + 90 + 110 to get 400 Saturday rentals.'),
    multi('f26', D, 'At which stations did rentals increase by at least 25% from Saturday to Sunday? Select all that apply.', ['Central', 'Harbor', 'Park', 'Market'], ['Central', 'Harbor', 'Park'], 'The relative increases are 30/120 = 25%, 20/80 = 25%, and 45/90 = 50% at Central, Harbor, and Park. Market rentals fell.'),
    num('f27', D, 'What fraction of the Harbor station’s weekend rentals occurred on Sunday? Enter a fraction.', [5, 9], 'Harbor had 80 + 100 = 180 weekend rentals. Of those, 100 occurred on Sunday, giving 100/180 = 5/9.'),
  ]),
  set('paper', 'Paper collected for recycling', {
    kind: 'bars', unit: 'Kilograms', max: 80, step: 20,
    rows: [['January', 40], ['February', 60], ['March', 50], ['April', 70], ['May', 80]],
  }, [
    select('f28', D, 'How many more kilograms of paper were collected in May than in March?', ['10', '20', '25', '30', '40'], '30', 'Subtract March’s 50 kilograms from May’s 80 kilograms to get 30 kilograms.'),
    multi('f29', D, 'In which months was the amount collected greater than the median monthly amount for the five months shown? Select all that apply.', ['January', 'February', 'March', 'April', 'May'], ['April', 'May'], 'The sorted monthly amounts are 40, 50, 60, 70, and 80. The median is 60, and April and May both exceed it.'),
    num('f30', D, 'What was the mean amount of paper collected per month over the five months shown, in kilograms?', '60', 'The total is 40 + 60 + 50 + 70 + 80 = 300 kilograms. The mean is 300 ÷ 5 = 60 kilograms.'),
  ]),
]

const standardSets = [
  set('exhibits', 'Attendance and membership by exhibit', {
    kind: 'table', headers: ['Exhibit', 'Visitors', 'Percent who were members'],
    rows: [['Light', 480, '25%'], ['Water', 350, '32%'], ['Sound', 600, '18%'], ['Motion', 400, '30%']],
  }, [
    select('s25', D, 'What was the total number of members who visited the Water and Sound exhibits, counting each visit separately?', ['190', '204', '212', '220', '232'], '220', 'Water had 350 × 0.32 = 112 member visits and Sound had 600 × 0.18 = 108. Together they had 220.'),
    multi('s26', D, 'At which exhibits did more than 300 visitors who were not members attend? Select all that apply.', ['Light', 'Water', 'Sound', 'Motion'], ['Light', 'Sound'], 'The numbers of visitors who were not members are 360, 238, 492, and 280, respectively. Only Light and Sound exceed 300.'),
    num('s27', D, 'What fraction of the combined visits to Light and Motion were member visits? Enter a fraction.', [3, 11], 'Light and Motion each had 120 member visits. There were 480 + 400 = 880 combined visits, giving 240/880 = 3/11.'),
  ]),
  set('workshops', 'Workshop registrations by quarter', {
    kind: 'bars', unit: 'Registrations', max: 100, step: 20, series: ['Online', 'In person'],
    rows: [['Q1', 40, 60], ['Q2', 50, 50], ['Q3', 70, 40], ['Q4', 80, 60]],
  }, [
    select('s28', D, 'By what percent did the total number of registrations increase from Q2 to Q4?', ['28%', '30%', '33⅓%', '40%', '50%'], '40%', 'Total registrations rose from 100 in Q2 to 140 in Q4, a 40% increase.'),
    multi('s29', D, 'In which quarters were at least 55% of registrations online? Select all that apply.', ['Q1', 'Q2', 'Q3', 'Q4'], ['Q3', 'Q4'], 'The online shares were 40%, 50%, about 63.6%, and about 57.1%, respectively. Only Q3 and Q4 reach 55%.'),
    num('s30', D, 'What fraction of all online registrations occurred in Q4? Enter a fraction.', [1, 3], 'There were 40 + 50 + 70 + 80 = 240 online registrations. Q4 accounted for 80, so its share was 80/240 = 1/3.'),
  ]),
]

const advancedSets = [
  set('shipping', 'Monthly shipments by warehouse', {
    kind: 'table', headers: ['Warehouse', 'Shipments in April', 'Change in May', 'Change in June'],
    rows: [['North', 1200, '+20%', '−25%'], ['East', 800, '−10%', '+25%'], ['South', 1000, '+10%', '+20%'], ['West', 600, '+50%', '−20%']],
    note: 'Each change is relative to the preceding month.',
  }, [
    select('h25', D, 'By what percent did the combined number of shipments from all four warehouses increase from April to June? Round to the nearest tenth of a percent.', ['8.0%', '9.5%', '11.7%', '12.5%', '14.2%'], '11.7%', 'April totaled 3,600. June shipments were 1,080, 900, 1,320, and 720, totaling 4,020. The increase is 420/3,600 ≈ 11.7%.'),
    multi('h26', D, 'Which warehouses shipped more units in June than in April, while also having at least one month when shipments decreased from the previous month? Select all that apply.', ['North', 'East', 'South', 'West'], ['East', 'West'], 'North finished below April, and South never decreased. East went 800 → 720 → 900, and West went 600 → 900 → 720.'),
    num('h27', D, 'Of the combined increase in shipments from May to June at the two warehouses where June shipments rose, what fraction came from South? Enter a fraction.', [11, 20], 'South rose from 1,100 to 1,320, an increase of 220. East rose from 720 to 900, an increase of 180. The required fraction is 220/(220 + 180) = 11/20.'),
  ]),
  set('train', 'Rail trips and on-time arrivals by line', {
    kind: 'bars', unit: 'Trips', max: 250, step: 50, series: ['Scheduled', 'On time'],
    rows: [['A', 150, 120], ['B', 180, 150], ['C', 200, 160], ['D', 240, 210]],
    note: 'Each scheduled trip was classified as on time or late.',
  }, [
    select('h28', D, 'By how many percentage points is the combined on-time rate for Lines B and D greater than the rate for Lines A and C? Round to the nearest tenth.', ['3.3', '4.8', '5.0', '5.7', '8.6'], '5.7', 'B and D have a combined rate of 360/420 ≈ 85.7%. A and C have a combined rate of 280/350 = 80%. The difference is approximately 5.7 percentage points.'),
    multi('h29', D, 'For which pairs of lines did their combined late trips account for at least half of all late trips shown? Select all that apply.', ['A and B', 'A and C', 'A and D', 'B and C', 'B and D', 'C and D'], ['A and C', 'B and C', 'C and D'], 'The lines had 30, 30, 40, and 30 late trips, totaling 130. Reaching at least 65 requires pairing Line C with any other line.'),
    num('h30', D, 'A late trip is selected at random from the trips shown. What is the probability that it was from a line with at least 200 scheduled trips? Enter a fraction.', [7, 13], 'Lines C and D meet the condition and had 40 + 30 = 70 late trips. There were 130 late trips in total, so the probability is 70/130 = 7/13.'),
  ]),
]

const base = {
  Foundation: { discrete: foundation, sets: foundationSets },
  Standard: { discrete: standard, sets: standardSets },
  Advanced: { discrete: advanced, sets: advancedSets },
  Challenge: CHALLENGE,
}
export const BANK = Object.fromEntries(Object.entries(base).map(([tier, bank]) => [tier, {
  discrete: [...bank.discrete, ...REFRESH[tier].discrete],
  sets: [...bank.sets, ...REFRESH[tier].sets],
}]))
export const REFRESH_COUNT = Object.values(REFRESH).reduce((total, bank) =>
  total + bank.discrete.length + bank.sets.reduce((count, group) => count + group.questions.length, 0), 0)
export const DATA_SETS = Object.fromEntries(Object.values(BANK).flatMap(tier => tier.sets).map(item => [item.id, item]))
export const QUESTIONS = Object.values(BANK).flatMap(tier => [...tier.discrete, ...tier.sets.flatMap(item => item.questions)])
export const BY_ID = Object.fromEntries(QUESTIONS.map(question => [question.id, question]))
