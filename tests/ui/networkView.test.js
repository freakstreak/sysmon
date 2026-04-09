const blessed = require('blessed');
const contrib = require('blessed-contrib');
const NetworkView = require('../../src/ui/networkView');

jest.mock('blessed');
jest.mock('blessed-contrib');

describe('NetworkView', () => {
  let mockScreen, mockGrid, mockRxGraph, mockTxGraph;
  let view;

  beforeEach(() => {
    mockScreen = {};
    mockGrid = { set: jest.fn() };
    mockRxGraph = { setData: jest.fn(), hide: jest.fn(), show: jest.fn() };
    mockTxGraph = { setData: jest.fn(), hide: jest.fn(), show: jest.fn() };
    mockNetTable = { setData: jest.fn(), hide: jest.fn(), show: jest.fn() };
    contrib.grid.mockReturnValue(mockGrid);
    mockGrid.set.mockReturnValueOnce(mockRxGraph).mockReturnValueOnce(mockTxGraph).mockReturnValueOnce(mockNetTable);
    view = new NetworkView(mockScreen, {});
  });

  test('instantiates correctly', () => {
    expect(view.rxGraph).toBe(mockRxGraph);
  });

  test('show calls show on widgets', () => {
    view.show();
    expect(mockRxGraph.show).toHaveBeenCalled();
    expect(mockTxGraph.show).toHaveBeenCalled();
    expect(mockNetTable.show).toHaveBeenCalled();
  });

  test('hide calls hide on widgets', () => {
    view.hide();
    expect(mockRxGraph.hide).toHaveBeenCalled();
    expect(mockTxGraph.hide).toHaveBeenCalled();
    expect(mockNetTable.hide).toHaveBeenCalled();
  });
});