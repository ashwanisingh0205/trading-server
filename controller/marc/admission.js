const admission = async (req, res) => {
  return res.status(200).json([
    { icon: 'lucide:arrow-right-from-line', title: 'Total Admission', Count: '118' },
    { icon: 'lucide:arrow-left-from-line', title: 'Total Discharge', Count: '156' },
    { icon: 'lucide:square-arrow-out-down-left', title: 'Cashless Admission', Count: '112' },
    { icon: 'lucide:square-arrow-out-up-right', title: 'Cashless Discharge', Count: '85' }
  ]);
};
export default admission;