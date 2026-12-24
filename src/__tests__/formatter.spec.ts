import { NotebookPanel } from '@jupyterlab/notebook';
import { FormattingExtension } from '../formatter';
import { settingsChanged } from '../settings';

jest.mock('@jupyterlab/apputils', () => ({
  ToolbarButton: class {
    node = document.createElement('div');
    parent: unknown = undefined;
    dispose() {}
  }
}));
jest.mock('@jupyterlab/notebook', () => ({}));
jest.mock('../formatter/formatter', () => ({
  JupyterlabNotebookCodeFormatter: class {}
}));
jest.mock('../comm', () => ({}));

const emit = (showFormatSQL: boolean) =>
  settingsChanged.emit({ showDeployNotebook: false, showFormatSQL });

describe('the Format SQL button', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('is shown when it was turned on before a notebook is open', () => {
    const extension = new FormattingExtension({} as any);
    emit(true);

    const panel = { isDisposed: false, toolbar: { insertItem: jest.fn() } };
    extension.createNew(panel as unknown as NotebookPanel, {} as any);
    expect((extension as any).formatSQLButton.parent).toBeUndefined();
  });

  it('follows settings that load before a notebook is open', () => {
    // A signal logs what its listeners throw
    const error = jest.spyOn(console, 'error').mockImplementation(() => {});
    const extension = new FormattingExtension({} as any);
    emit(true);
    emit(false);
    expect(error).not.toHaveBeenCalled();

    const panel = { isDisposed: false, toolbar: { insertItem: jest.fn() } };
    extension.createNew(panel as unknown as NotebookPanel, {} as any);
    expect((extension as any).formatSQLButton.parent).toBeNull();

    const before = panel.toolbar.insertItem.mock.calls.length;
    emit(true);
    expect(panel.toolbar.insertItem).toHaveBeenCalledTimes(before + 1);

    panel.isDisposed = true;
    emit(true);
    expect(panel.toolbar.insertItem).toHaveBeenCalledTimes(before + 1);
    expect(error).not.toHaveBeenCalled();
  });
});
