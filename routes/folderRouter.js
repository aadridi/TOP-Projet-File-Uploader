import { Router } from 'express';
import { postCreateFolder, getFolder, postUploadFile, postRenameFolder, postDeleteFolder } from '../controllers/folderController.js';
import { isAuthenticated, ensureFolderOwnership } from '../middlewares/authMiddleware.js';
import { ensureFileBelongsToFolder } from '../middlewares/fileMiddleware.js';
import { getFileDetails, downloadFile } from '../controllers/fileController.js';
import { upload } from '../middlewares/uploadMiddleware.js';
import { validateFileContent } from '../middlewares/fileValidationMiddleware.js';

const folderRouter = Router();

folderRouter.post('/create', isAuthenticated, postCreateFolder);
folderRouter.get('/:folderId', isAuthenticated, getFolder);
folderRouter.post('/:folderId/upload', isAuthenticated, ensureFolderOwnership, upload.single('uploadedFile'), validateFileContent, postUploadFile);
folderRouter.post('/:folderId/rename', isAuthenticated, ensureFolderOwnership, postRenameFolder);
folderRouter.post('/:folderId/delete', isAuthenticated, ensureFolderOwnership, postDeleteFolder);
folderRouter.get('/:folderId/files/:fileId', isAuthenticated, ensureFolderOwnership, ensureFileBelongsToFolder, getFileDetails);
folderRouter.get('/:folderId/files/:fileId/download', isAuthenticated, ensureFolderOwnership, ensureFileBelongsToFolder, downloadFile);

export { folderRouter };
