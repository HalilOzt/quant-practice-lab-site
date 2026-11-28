import { TOPICS, compare, select, multi, num, set } from './items.js'

const [A, L, G, D] = TOPICS

export const REFRESH = {
  Foundation: {
    discrete: [
      select('rf01', A, 'A store subtracts a $60 trade-in credit from the price of a tablet before applying an 8% sales tax. The total charged is $324. What was the price before the credit and tax?', ['$300', '$340', '$348', '$360', '$384'], '$360', 'The price after the credit is $324 ÷ 1.08 = $300. Adding back the $60 credit gives $360.'),
      compare('rf02', L, 'The real numbers p and q satisfy 2p + 5q = 80 and 2p + 3q = 60.', ['q', '10'], 2, 'Subtract the second equation from the first. The result is 2q = 20, so q = 10.'),
      select('rf03', L, 'Which expression is equivalent to (3x − 2)(2x + 5) for every real number x?', ['6x² − 10', '6x² + x − 10', '6x² + 11x − 10', '6x² + 15x − 10', '6x² + 19x − 10'], '6x² + 11x − 10', 'Distribute the factors to obtain 6x² + 15x − 4x − 10. The two linear terms combine to 11x.'),
      num('rf04', G, 'A 48-centimeter wire is bent into a rectangle whose width is 4 centimeters less than its length. The same wire is then bent into a square. How many square centimeters greater is the square’s area?', '4', 'The rectangle has sides summing to 24 and differing by 4, so its sides are 14 and 10. The square has side 12. The area difference is 144 − 140 = 4.'),
      multi('rf05', D, 'A group has 40 members. Of them, 25 attend monthly meetings, 18 volunteer at events, and 9 do both. Which statements are true? Select all that apply.', ['Six members do neither.', 'Nine members do exactly one of the two activities.', 'Thirty-four members do at least one of the two activities.', 'Sixteen members attend meetings but do not volunteer.'], ['Six members do neither.', 'Thirty-four members do at least one of the two activities.', 'Sixteen members attend meetings but do not volunteer.'], 'The number doing at least one activity is 25 + 18 − 9 = 34, leaving 6 who do neither. The meeting-only count is 25 − 9 = 16. Exactly one activity is done by 34 − 9 = 25 members.'),
      num('rf06', A, 'Two identical machines working together package 160 meals in 40 minutes. At their constant individual rates, how many meals do they package in 90 minutes if only one machine runs for the first 45 minutes and both run for the last 45 minutes?', '270', 'Each machine packages 160 ÷ (2 × 40) = 2 meals per minute. The first period produces 90 meals. The second produces 180, for a total of 270.'),
    ],
    sets: [
      set('bikeshare-trends', 'Bike-share trips by route', {
        kind: 'line', headers: ['Quarter', 'Silver route', 'Green route'],
        yLabel: 'Trips (hundreds)', yMax: 50, yStep: 10,
        rows: [['Q1', 30, 20], ['Q2', 40, 30], ['Q3', 35, 45], ['Q4', 50, 40]],
      }, [
        select('rf07', D, 'How many trips were recorded on the two routes combined in Q3?', ['800', '3,500', '4,500', '7,500', '8,000'], '8,000', 'In Q3 the routes recorded 35 and 45 hundreds of trips. The combined count is (35 + 45) × 100 = 8,000.'),
        multi('rf08', D, 'In which quarters were trips on the Green route at least 70% of trips on the Silver route? Select all that apply.', ['Q1', 'Q2', 'Q3', 'Q4'], ['Q2', 'Q3', 'Q4'], 'The ratios are 20/30, 30/40, 45/35, and 40/50. The first is below 70%. The others are at least 70%.'),
        num('rf09', D, 'What was the percent increase in Silver route trips from Q2 to Q4? Enter the number without a percent sign.', '25', 'Silver route trips increased from 40 to 50 hundreds. Relative to Q2, the increase is (50 − 40)/40 = 25%.'),
      ]),
    ],
  },
  Standard: {
    discrete: [
      compare('rs01', A, 'A tram pass originally cost P before a 5% tax. The operator increases the pretax price by 10%, and the tax is removed. P is positive.', ['The percent increase in the price paid', '5%'], 1, 'The old amount paid was 1.05P and the new amount is 1.10P. The increase relative to the old amount is 0.05/1.05, about 4.76%.'),
      select('rs02', L, 'A line parallel to 4x + 3y = 12 passes through the midpoint of the segment joining (−1, 6) and (5, 2). What is the x-coordinate of the line’s x-intercept?', ['2', '3', '4', '5', '6'], '5', 'The midpoint is (2, 4). The parallel line has equation 4x + 3y = 4(2) + 3(4) = 20. Setting y = 0 gives x = 5.'),
      multi('rs03', G, 'Which numbers of sides give a regular polygon whose interior angle, measured in degrees, is a multiple of 15? Select all that apply.', ['5', '6', '8', '9', '10', '12'], ['6', '8', '12'], 'An interior angle of a regular n-sided polygon is 180° − 360°/n. For the listed choices the angles are 108°, 120°, 135°, 140°, 144°, and 150°, respectively.'),
      num('rs04', A, 'A file download is 7/12 complete. After another 35 megabytes are downloaded, it is 3/4 complete. What is the size of the entire file, in megabytes?', '210', 'The extra 35 megabytes represent 3/4 − 7/12 = 1/6 of the file. The entire file is 6 × 35 = 210 megabytes.'),
      compare('rs05', D, 'Wait times at desks R and S are modeled by normal distributions. For R, the mean is 14 minutes and the standard deviation is 3 minutes. For S, the mean is 20 minutes and the standard deviation is 6 minutes.', ['The modeled proportion of wait times at R greater than 17 minutes', 'The modeled proportion of wait times at S greater than 26 minutes'], 2, 'The thresholds 17 and 26 are each one standard deviation above their respective means. A normal distribution has the same proportion above that standardized threshold.'),
      num('rs06', G, 'A rectangular sign measures 16 centimeters by 10 centimeters. A border of uniform width is added outside the sign on all four sides. The sign and border together form a rectangle of area 280 square centimeters. What is the width of the border in centimeters?', '2', 'With width w, the expanded area is (16 + 2w)(10 + 2w). Equating it to 280 gives 4(w + 15)(w − 2) = 0. Only w = 2 is positive.'),
    ],
    sets: [
      set('service-request-share', 'Help requests by category', {
        kind: 'pie', headers: ['Category', 'Share of requests'],
        rows: [['Billing', 25], ['Account access', 30], ['Devices', 20], ['Data', 15], ['Other', 10]],
        note: 'The chart shows all 3,600 requests in the sample. Each request belongs to one category.',
      }, [
        select('rs07', D, 'If 20% of account access requests and 25% of billing requests were escalated, how many requests from those two categories were escalated?', ['405', '420', '432', '441', '495'], '441', 'Escalated account access requests total 3,600 × 0.30 × 0.20 = 216. Escalated billing requests total 3,600 × 0.25 × 0.25 = 225. The combined number is 441.'),
        multi('rs08', D, 'If the total number of requests increased by 20% and the category shares stayed the same, which categories would gain at least 144 requests? Select all that apply.', ['Billing', 'Account access', 'Devices', 'Data', 'Other'], ['Billing', 'Account access', 'Devices'], 'The increase would be 720 requests. A gain of at least 144 requires a category share of at least 144/720 = 20%.'),
        num('rs09', D, 'If 180 requests were moved from Devices to Data, what would be the ratio of Data requests to Devices requests? Enter a fraction.', [4, 3], 'Data starts with 540 requests and rises to 720. Devices starts with 720 and falls to 540. The ratio 720/540 simplifies to 4/3.'),
      ]),
    ],
  },
  Advanced: {
    discrete: [
      compare('ra01', A, 'The positive integer n is divisible by 18 but is not divisible by 4. It has exactly 18 positive divisors.', ['The number of odd positive divisors of n', '9'], 2, 'The prime factorization of n contains exactly one factor of 2. Every odd divisor d pairs with the distinct even divisor 2d, so exactly half of the 18 divisors are odd.'),
      multi('ra02', A, 'Which values could be the remainder when the square of an integer is divided by 12? Select all that apply.', ['0', '1', '3', '4', '6', '9'], ['0', '1', '4', '9'], 'The square remainders repeat when the integer increases by 6 because (n + 6)² − n² = 12n + 36. Squaring 0 through 5 gives remainders 0, 1, 4, 9, 4, and 1.'),
      select('ra03', L, 'For every real x, the function f satisfies f(x + 2) − f(x) = 4x + 10. If f(−1) = 3, what is f(3)?', ['13', '17', '19', '21', '23'], '23', 'At x = −1 the change from f(−1) to f(1) is 6, so f(1) = 9. At x = 1 the change from f(1) to f(3) is 14, so f(3) = 23.'),
      compare('ra04', G, 'Two circles are externally tangent and the distance between their centers is 15.', ['The sum of the areas of the two circles', '113π'], 3, 'The radii sum to 15. Radii 7 and 8 have combined area 113π. Radii 6 and 9 have combined area 117π, so equality and a greater value are both possible.'),
      num('ra05', D, 'A continuous distribution is symmetric about 30. Exactly 35% of observations lie between 26 and 30. Among observations greater than 26, what fraction are greater than 34? Enter a fraction.', [3, 17], 'Symmetry gives 35% between 30 and 34. The two tails beyond 26 and 34 are equal and total 30%, so 15% is above 34. Of the 85% above 26, the fraction above 34 is 15/85 = 3/17.'),
      select('ra06', G, 'A regular octagon is cut from a square by removing four isosceles right triangles, one at each corner. Each removed triangle has two legs of length 3 centimeters. What is the area of the octagon in square centimeters?', ['18 + 18√2', '18 + 36√2', '36 + 18√2', '36 + 36√2', '54 + 36√2'], '36 + 36√2', 'Each cut edge is a hypotenuse of length 3√2. Because the octagon is regular, the remaining segment of each original side is also 3√2. The square has side 6 + 3√2. Its area is 54 + 36√2, and the four removed triangles total 18.'),
    ],
    sets: [
      set('terminal-time-spread', 'Processing times at three terminals', {
        kind: 'box', headers: ['Terminal', 'Minimum', 'First quartile', 'Median', 'Third quartile', 'Maximum'],
        xLabel: 'Processing time (seconds)', xMax: 60, xStep: 10,
        rows: [['North', 12, 18, 26, 34, 48], ['South', 10, 20, 24, 30, 42], ['East', 16, 20, 28, 36, 50]],
        note: 'Whiskers show minimum and maximum values. The box spans the first to the third quartile, and the line inside marks the median.',
      }, [
        select('ra07', D, 'For each terminal, subtract the interquartile range from the range. What is the greatest of the three differences, in seconds?', ['12', '18', '20', '22', '26'], '22', 'The differences for North, South, and East are (48 − 12) − (34 − 18) = 20, (42 − 10) − (30 − 20) = 22, and (50 − 16) − (36 − 20) = 18.'),
        multi('ra08', D, 'Which statements are true? Select all that apply.', ['South has the smallest interquartile range.', 'The greatest recorded time was at East.', 'North has a greater median than East.', 'Every South observation is less than every North observation.', 'North and East have equal interquartile ranges.'], ['South has the smallest interquartile range.', 'The greatest recorded time was at East.', 'North and East have equal interquartile ranges.'], 'The interquartile ranges are 16, 10, and 16. East has the highest maximum, 50. North’s median is 26, below East’s 28, and South’s maximum of 42 exceeds North’s minimum of 12.'),
        num('ra09', D, 'What is the ratio of South’s interquartile range to the mean of North’s and East’s interquartile ranges? Enter a fraction.', [5, 8], 'South’s interquartile range is 30 − 20 = 10. North and East each have an interquartile range of 16. The ratio is 10/16 = 5/8.'),
      ]),
    ],
  },
  Challenge: {
    discrete: [
      num('rx01', A, 'Let a be the number of positive multiples of 12 that are at most n, and let b be the number of positive multiples of 18 that are at most n. For how many positive integers n is a − b = 7?', '36', 'Write n = 36k + r for 0 ≤ r < 36. Each block of 36 adds three multiples of 12 and two of 18. Within a block the difference is k on residues 0–11 and 18–23, and k + 1 on residues 12–17 and 24–35. Each pattern has 18 residues, giving 18 cases at k = 7 and 18 at k = 6.'),
      compare('rx02', A, 'A subscription originally costs $80. A discount of p percent is applied, followed by a surcharge of p percent on the discounted price. Here 0 < p < 100. The resulting price is between $72 and $75, inclusive.', ['p', '30'], 3, 'The resulting price is 80[1 − (p/100)²]. With p = 25 it is $75. With p = 31 it is $72.312. Both prices qualify, but one p is below 30 and the other is above 30.'),
      multi('rx03', L, 'For which values of k does |x² − 9| = k have exactly four distinct real solutions for x? Select all that apply.', ['−1', '0', '1', '4', '9', '10'], ['1', '4'], 'The two branches are x² = 9 + k and x² = 9 − k. To give four distinct roots, both right-hand sides must be positive and distinct, which requires 0 < k < 9.'),
      select('rx04', G, 'Two circles with radii 5 and 12 intersect at two points. The distance between their centers is 13. What is the distance between the points of intersection?', ['60/13', '120/17', '120/13', '10', '13'], '120/13', 'A point of intersection and the two centers form a 5-12-13 right triangle. The altitude from that point to the line joining the centers is 5 × 12/13 = 60/13. The intersection points lie on opposite sides of that line at equal distances from it, so their separation is 120/13.'),
      compare('rx05', D, 'A list of eight distinct real numbers has a median of 20. A ninth number equal to 21 is added to the list.', ['The median of the new list', '21'], 3, 'The new median is the smaller of 21 and the original fifth value. The original middle pair could be 19.5 and 20.5, yielding a new median of 20.5, or 18 and 22, yielding a new median of 21.'),
      num('rx06', L, 'A linear function f has a positive slope, f(3) = 9, and f(f(1)) = 1. What is f(6)?', '21', 'For slope k, f(x) = kx + 9 − 3k. Substituting f(1) = 9 − 2k gives f(f(1)) = 9 + 6k − 2k². Setting that equal to 1 gives (k − 4)(k + 1) = 0. The positive slope is 4, so f(6) = 21.'),
    ],
    sets: [
      set('warehouse-scan-pilot', 'Warehouse scanner training pilot', {
        kind: 'scatter', headers: ['Warehouse', 'Training hours', 'Unresolved scans per 1,000'],
        xLabel: 'Training hours', xMax: 50, xStep: 10,
        yLabel: 'Unresolved scans per 1,000', yMax: 40, yStep: 8,
        rows: [['A', 10, 36], ['B', 20, 24], ['C', 20, 32], ['D', 30, 20], ['E', 40, 24], ['F', 50, 12]],
        note: 'Each point represents one warehouse. Training hours are measured per employee.',
      }, [
        select('rx07', D, 'Which warehouse is farthest above the line through points A and F, measured vertically?', ['B', 'C', 'D', 'E', 'F'], 'E', 'The reference line has slope (12 − 36)/(50 − 10) = −0.6. At x = 20, 30, and 40 it has y-values 30, 24, and 18. C is 2 above the line and E is 6 above it. B and D are below it, and F is on it.'),
        multi('rx08', D, 'For which warehouses does dividing the unresolved-scan rate by the number of training hours give a value of 1 or less? Select all that apply.', ['A', 'B', 'C', 'D', 'E', 'F'], ['D', 'E', 'F'], 'The quotient is at most 1 exactly when the vertical value is at most the horizontal value. That holds at D (20 ≤ 30), E (24 ≤ 40), and F (12 ≤ 50).'),
        num('rx09', D, 'What is the ratio of the mean unresolved-scan rate at warehouses with at least 30 training hours to the mean rate at the other warehouses? Enter a fraction.', [14, 23], 'Each group has three warehouses. The sums of their rates are 20 + 24 + 12 = 56 and 36 + 24 + 32 = 92. The means are therefore in the ratio 56/92 = 14/23.'),
      ]),
      set('resolution-frequency', 'Resolution times for a support queue', {
        kind: 'histogram', headers: ['Minutes', 'Number of requests'],
        xLabel: 'Resolution time (minutes)', yLabel: 'Requests', yMax: 20, yStep: 5,
        boundaries: [0, 10, 20, 30, 40, 50],
        rows: [['0 to <10', 6], ['10 to <20', 12], ['20 to <30', 18], ['30 to <40', 9], ['40 to <50', 5]],
        note: 'Times are recorded in whole minutes. Each interval includes its lower endpoint and excludes its upper endpoint.',
      }, [
        select('rx10', D, 'What is the greatest possible mean resolution time for all requests shown, in minutes?', ['19', '23.5', '27', '28', '29'], '28', 'Maximize each recorded time within its interval. The respective maxima are 9, 19, 29, 39, and 49. The weighted total is 1,400 minutes for 50 requests, so the greatest possible mean is 28.'),
        multi('rx11', D, 'Which of the following could be the median resolution time, in minutes? Select all that apply.', ['19', '20', '21.5', '28', '29.5', '30'], ['20', '21.5', '28'], 'There are 50 requests. The 25th and 26th times both lie in the 20-to-under-30 interval, so their average can range from 20 to 29 in half-minute steps.'),
        num('rx12', D, 'Two different requests are chosen uniformly at random. Given that neither is in the 20-to-under-30 interval, what is the probability that one took less than 20 minutes and the other took at least 30 minutes? Enter a fraction.', [63, 124], 'Of the 32 eligible requests, 18 took less than 20 minutes and 14 took at least 30. There are 18 × 14 = 252 favorable pairs and 32 × 31/2 = 496 possible pairs. The fraction simplifies to 63/124.'),
      ]),
    ],
  },
}
