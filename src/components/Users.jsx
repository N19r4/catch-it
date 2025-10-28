import { Avatar } from 'primereact/avatar';
import { AvatarGroup } from 'primereact/avatargroup';

export const Users = () => {
    const userImages = [
        "https://primefaces.org/cdn/primereact/images/avatar/amyelsner.png",
        "https://primefaces.org/cdn/primereact/images/avatar/asiyajavayant.png",
        "https://primefaces.org/cdn/primereact/images/avatar/onyamalimba.png",
        "https://primefaces.org/cdn/primereact/images/avatar/ionibowcher.png",
        "https://primefaces.org/cdn/primereact/images/avatar/xuxuefeng.png",
    ];
    return (
        <div className="card flex justify-content-center">
            <AvatarGroup>
                {userImages.map((image, index) => (
                    <Avatar key={index} image={image} size="large" shape="circle" />
                ))}
                <Avatar label="+2" shape="circle" size="large"/>
            </AvatarGroup>
        </div>
    )
}
  