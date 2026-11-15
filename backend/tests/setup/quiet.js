jest.mock('morgan', () => () => (req, res, next) => next());

jest.spyOn(console, 'info').mockImplementation(() => {});
