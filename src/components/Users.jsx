import { Avatar } from "primereact/avatar";
import { AvatarGroup } from "primereact/avatargroup";

export const Users = ({ players }) => {
  return (
    <div className="card flex justify-content-center">
      <AvatarGroup>
        {players.map((player, index) => (
          <Avatar
            key={index}
            image={`https://ui-avatars.com/api/?name=${encodeURIComponent(player)}&background=random`}
            size="large"
            shape="circle"
          />
        ))}
      </AvatarGroup>
    </div>
  );
};
