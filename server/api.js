const {Travel} = require("./models") 

const getSources = async (req, res) => {
    try {
      const sources = await Travel.distinct('source');
      res.json(sources);
    } catch (error) {
      res.status(500).json({ error: 'Error fetching distinct sources' });
    }
  }

const searchFlights = async (req, res) => {
  const { source, destination, date } = req.query;

  if (!source || !destination || !date) {
    return res.status(400).json({ error: 'Source, destination, and date are required' });
  }

  try {
    const startDate = new Date(date);
    startDate.setHours(0, 0, 0, 0);

    const endDate = new Date(startDate);
    endDate.setHours(23, 59, 59, 999);

    const travels = await Travel.find({
      source: source,
      destination: destination,
      departureDate: { $gte: startDate, $lte: endDate }
    });

    if (travels.length === 0) {
      return res.status(404).json({ message: 'No travels found for the given source, destination, and date' });
    }

    res.json(travels);
  } catch (error) {
    console.error('Error fetching travels:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

module.exports = {getSources, searchFlights}