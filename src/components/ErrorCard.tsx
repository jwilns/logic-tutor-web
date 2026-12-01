export default function ErrorCard({ message }: { message: string }) {
  return (
    <div className="card" role="alert">
      <p className="strong">요청을 처리하지 못했습니다.</p>
      <p className="sub">{message}</p>
    </div>
  );
}
