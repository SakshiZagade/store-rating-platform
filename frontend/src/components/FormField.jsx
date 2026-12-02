export default function FormField({ label, name, error, as: Tag = 'input', children, ...rest }) {
  return (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      <Tag id={name} name={name} className={error ? 'invalid' : ''} {...rest}>
        {children}
      </Tag>
      {error && <span className="field-error">{error}</span>}
    </div>
  );
}
