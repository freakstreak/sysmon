const blessed = require('blessed');
const ProcessesView = require('../../src/ui/processesView');

jest.mock('blessed');

describe('ProcessesView', () => {
  let mockScreen, mockTable;
  let view;

  beforeEach(() => {
    mockScreen = { key: jest.fn() };
    mockList = { hide: jest.fn(), show: jest.fn(), focus: jest.fn(), setItems: jest.fn(), on: jest.fn() };
    mockTextbox = { hide: jest.fn(), show: jest.fn(), focus: jest.fn(), on: jest.fn() };
    blessed.list.mockReturnValue(mockList);
    blessed.textbox.mockReturnValue(mockTextbox);
    view = new ProcessesView(mockScreen, {});
  });

  test('instantiates correctly', () => {
    expect(view.list).toBe(mockList);
  });

  test('show calls list methods', () => {
    view.show();
    expect(mockList.show).toHaveBeenCalled();
    expect(mockList.focus).toHaveBeenCalled();
  });

  test('hide calls list.hide', () => {
    view.hide();
    expect(mockList.hide).toHaveBeenCalled();
  });
});