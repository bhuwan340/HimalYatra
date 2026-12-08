import { cloudinary } from '../config/coludinary.js';

const insertCloudImg=async(id,files,folderName)=>{
    const imageData=[];
    for (const file of files) {
            const result = await new Promise((resolve, reject) => {
                const stream = cloudinary.uploader.upload_stream(
                { folder: folderName },
                (error, result) => {
                    if (error) return reject(error);
                    resolve(result);
                }
                );
                stream.end(file.buffer);
            });
             // store data for bulk insert
            imageData.push([
                result.public_id,
                id,
                result.secure_url
            ]);
            console.log(result);
        }
        return imageData;
}
const deleteCloudImg = async (imageData) => {
  return Promise.all(
    imageData.map((img) =>
      cloudinary.uploader.destroy(img[0]) // public_id
    )
  );
};

const deleteImgById=(ids)=>{
  return Promise.all(
    ids.map((id) =>
      cloudinary.uploader.destroy(id) // public_id
    )
  );
}
const cloudinaryOpe={
    insertCloudImg,
    deleteCloudImg,
    deleteImgById
}

export{cloudinaryOpe};