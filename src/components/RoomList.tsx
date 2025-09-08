interface Room {
  id: string;
  name: string;
  capacity: number;
  description: string;
  amenities: string[];
}

interface RoomListProps {
  rooms: Room[];
  selectedRoom: Room | null;
  onRoomSelect: (room: Room) => void;
  onBookRoom: () => void;
}

export function RoomList({ rooms, selectedRoom, onRoomSelect, onBookRoom }: RoomListProps) {
  return (
    <div className="space-y-4">
      {rooms.map((room) => (
        <div
          key={room.id}
          className={`p-4 border rounded-lg cursor-pointer transition-colors ${
            selectedRoom?.id === room.id
              ? 'border-blue-500 bg-blue-50'
              : 'border-gray-200 hover:border-gray-300'
          }`}
          onClick={() => onRoomSelect(room)}
        >
          <div className="flex justify-between items-start mb-2">
            <h3 className="font-semibold text-gray-900">{room.name}</h3>
            <span className="text-sm text-gray-500">
              {room.capacity} seats
            </span>
          </div>
          
          <p className="text-sm text-gray-600 mb-3">{room.description}</p>
          
          <div className="flex flex-wrap gap-1 mb-3">
            {room.amenities.map((amenity) => (
              <span
                key={amenity}
                className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded"
              >
                {amenity}
              </span>
            ))}
          </div>

          {selectedRoom?.id === room.id && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onBookRoom();
              }}
              className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 transition-colors"
            >
              Book This Room
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
